"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { downloadCsv } from "@/lib/csv";
import { PERIODS, type DashboardData, type Kpi, type OrderStatus, type Period } from "@/lib/types";
import Sidebar, { type NavKey } from "./Sidebar";
import Topbar from "./Topbar";
import KpiCard from "./KpiCards";
import RevenueChart from "./RevenueChart";
import DonutChart from "./DonutChart";
import TopProducts from "./TopProducts";
import RecentOrders from "./RecentOrders";
import LocationMap from "./LocationMap";
import ReportModal from "./ReportModal";
import { Toast, UiContext, useMagnetic } from "./ui";

const KPI_ORDER: Kpi["key"][] = ["revenue", "orders", "customers", "conversion"];
const ALL_STATUSES: OrderStatus[] = ["Completed", "Processing", "Pending"];
const SECTION: Partial<Record<NavKey, string>> = {
  analytics: "sec-revenue",
  orders: "sec-orders",
  products: "sec-products",
  customers: "sec-location",
};

export default function Dashboard({ data }: { data: DashboardData }) {
  const root = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLElement>(null);
  const reportBtn = useMagnetic<HTMLButtonElement>(0.28);

  const [ready, setReady] = useState(false);
  const [nav, setNav] = useState<NavKey>("dashboard");
  const [menu, setMenu] = useState(false);
  const [modal, setModal] = useState(false);
  const [period, setPeriodState] = useState<Period>("this");
  const [chartP, setChartP] = useState<Period>("this");
  const [catP, setCatP] = useState<Period>("this");
  const [locP, setLocP] = useState<Period>("this");
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus[]>(ALL_STATUSES);
  const [orders, setOrders] = useState(data.orders);
  const [toasts, setToasts] = useState<{ id: number; msg: string }[]>([]);
  const toastId = useRef(0);

  const notify = useCallback((msg: string) => {
    setToasts((t) => [...t.slice(-2), { id: ++toastId.current, msg }]);
  }, []);

  const setPeriod = (p: Period) => {
    setPeriodState(p);
    setChartP(p);
    setCatP(p);
    setLocP(p);
  };

  const kpis = useMemo(
    () =>
      KPI_ORDER.map((k) => data.kpis.find((x) => x.period === period && x.key === k)).filter(
        (x): x is Kpi => Boolean(x),
      ),
    [data.kpis, period],
  );

  const needle = q.trim().toLowerCase();
  const products = useMemo(
    () => data.products.filter((p) => !needle || p.name.toLowerCase().includes(needle)),
    [data.products, needle],
  );
  const visibleOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          statusFilter.includes(o.status) &&
          (!needle || o.customer.toLowerCase().includes(needle) || o.code.toLowerCase().includes(needle)),
      ),
    [orders, statusFilter, needle],
  );

  const onStatus = useCallback((id: number, status: OrderStatus) => {
    setOrders((os) => os.map((o) => (o.id === id ? { ...o, status } : o)));
  }, []);
  const exportSummary = () => {
    const rows: unknown[][] = [
      ...data.kpis
        .filter((kpi) => kpi.period === period)
        .map((kpi) => ["KPI", kpi.key, kpi.value, kpi.change]),
      ...data.categories
        .filter((category) => category.period === period)
        .map((category) => ["Category", category.name, category.amount, ""]),
    ];
    downloadCsv(`quantro-summary-${period}.csv`, ["Section", "Name", "Value", "Change (%)"], rows);
    notify("Summary downloaded");
  };

  /* ---------------- intro timeline ---------------- */
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setReady(true);
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo('[data-intro="ghost"]', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.12 }, 0)
        .fromTo('[data-intro="frame"]', { opacity: 0, y: 36, scale: 0.975 }, { opacity: 1, y: 0, scale: 1, duration: 1 }, 0.1)
        .fromTo('[data-intro="side"]', { opacity: 0, x: -26 }, { opacity: 1, x: 0, duration: 0.6, stagger: 0.05 }, 0.35)
        .fromTo('[data-intro="top"]', { opacity: 0, y: -18 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.07 }, 0.4)
        .fromTo('[data-intro="panel"]', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8 }, 0.45)
        .fromTo('[data-intro="head"]', { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08 }, 0.65)
        .fromTo('[data-intro="kpi"]', { opacity: 0, y: 44, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.09, ease: "back.out(1.5)" }, 0.75)
        .fromTo('[data-intro="card"]', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.1 }, 1.05)
        .call(() => setReady(true), [], 1.0)
        .call(() => {
          gsap.set("[data-intro]", { clearProps: "transform" });
        });
    },
    { scope: root },
  );

  /* ---------------- cursor spotlight (event delegation) ---------------- */
  const onPointerMove = (e: React.PointerEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>(".spot");
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  /* ---------------- navigation ---------------- */
  const go = (k: NavKey) => {
    if (k === "reports") return setModal(true);
    if (k === "marketing" || k === "settings") {
      return notify(`${k === "marketing" ? "Marketing" : "Settings"} is coming soon`);
    }
    setNav(k);
    const id = SECTION[k];
    const el = id ? document.getElementById(id) : null;
    gsap.to(main.current, {
      scrollTo: { y: el ?? 0, offsetY: 24 },
      duration: 0.9,
      ease: "power3.inOut",
      onComplete: () => {
        if (!el) return;
        gsap.fromTo(
          el,
          { boxShadow: "0 0 0 0px rgba(245,158,11,0)" },
          { boxShadow: "0 0 0 5px rgba(245,158,11,0.4)", duration: 0.4, yoyo: true, repeat: 1, clearProps: "boxShadow" },
        );
      },
    });
  };

  const compare = PERIODS.find((p) => p.value === period)!.compare;

  return (
    <UiContext.Provider value={{ notify, ready }}>
      <div ref={root} onPointerMove={onPointerMove} className="h-[100dvh] w-full p-2 pt-3 sm:p-4 sm:pt-5 lg:px-8 lg:pb-6">
        <div className="relative mx-auto h-full max-w-[1680px]">
          <div data-intro="ghost" className="absolute inset-x-[6%] bottom-0 top-0 rounded-[30px] border border-white/[0.04] bg-[#232323]" />
          <div data-intro="ghost" className="absolute inset-x-[3%] bottom-0 top-[8px] rounded-[30px] border border-white/[0.05] bg-[#1a1a1a]" />

          <div
            data-intro="frame"
            className="absolute inset-x-0 bottom-0 top-[16px] flex overflow-hidden rounded-[28px] border border-white/10 bg-[#111] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.06)]"
          >
            <Sidebar
              active={nav}
              onNavigate={go}
              open={menu}
              onClose={() => setMenu(false)}
              onUpgrade={() => notify("Pro plan: advanced analytics unlocked for your 14-day trial")}
            />

            <div className="flex min-w-0 flex-1 flex-col">
              <Topbar
                q={q}
                setQ={setQ}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                period={period}
                setPeriod={setPeriod}
                onMenu={() => setMenu(true)}
              />

              <main
                ref={main}
                data-intro="panel"
                className="scroll-slim mx-2 mb-2 flex-1 overflow-y-auto rounded-[22px] bg-white p-4 shadow-[0_0_0_1px_rgba(255,255,255,0.05)] sm:p-5 lg:mb-3 lg:ml-0 lg:mr-3 lg:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h1 data-intro="head" className="text-[26px] font-extrabold leading-tight tracking-tight sm:text-[30px]">
                      Sales Dashboard
                    </h1>
                    <p data-intro="head" className="mt-1 text-[13px] text-neutral-500">
                      Explore your business performance with sample dashboard data.
                    </p>
                  </div>
                  <button
                    data-intro="head"
                    ref={reportBtn}
                    onClick={() => setModal(true)}
                    className="sheen group flex h-11 items-center gap-2.5 rounded-xl bg-[#111] pl-3 pr-4 text-[13px] font-semibold text-white shadow-[0_10px_24px_-8px_rgba(0,0,0,0.6)] transition-shadow hover:shadow-[0_14px_32px_-6px_rgba(245,158,11,0.55)]"
                  >
                    <span className="grid h-6 w-6 place-items-center rounded-md bg-amber-500 text-black transition-transform duration-500 group-hover:rotate-90">
                      <Plus size={15} strokeWidth={3} />
                    </span>
                    Create Report
                  </button>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" style={{ perspective: 1200 }}>
                  {kpis.map((k, i) => (
                    <KpiCard key={k.key} kpi={k} index={i} compare={compare} onExportSummary={exportSummary} />
                  ))}
                </div>

                <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                  <RevenueChart daily={data.daily} period={chartP} onPeriod={setChartP} />
                  <DonutChart categories={data.categories} period={catP} onPeriod={setCatP} />
                </div>

                <div className="mt-4 grid gap-4 lg:grid-cols-2 2xl:grid-cols-[1.15fr_1fr_1.1fr]">
                  <TopProducts products={products} query={needle} />
                  <RecentOrders orders={visibleOrders} query={needle} onStatus={onStatus} />
                  <div className="lg:col-span-2 2xl:col-span-1">
                    <LocationMap map={data.map} locations={data.locations} period={locP} onPeriod={setLocP} />
                  </div>
                </div>
              </main>
            </div>
          </div>
        </div>
      </div>

      {modal && (
        <ReportModal
          initialPeriod={period}
          data={{ ...data, orders }}
          onClose={() => {
            setModal(false);
          }}
        />
      )}

      <div className="pointer-events-none fixed bottom-5 right-5 z-[80] flex flex-col items-end gap-2">
        {toasts.map((t) => (
          <Toast key={t.id} msg={t.msg} onDone={() => setToasts((x) => x.filter((y) => y.id !== t.id))} />
        ))}
      </div>
    </UiContext.Provider>
  );
}
