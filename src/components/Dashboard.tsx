"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { downloadCsv } from "@/lib/csv";
import { PERIODS, type DashboardData, type Kpi, type OrderStatus, type Period } from "@/lib/types";
import KpiCard from "./KpiCards";
import RevenueChart from "./RevenueChart";
import DonutChart from "./DonutChart";
import TopProducts from "./TopProducts";
import RecentOrders from "./RecentOrders";
import LocationMap from "./LocationMap";
import ReportModal from "./ReportModal";
import RecentCustomers from "./RecentCustomers";
import SalesPerformance from "./SalesPerformance";
import { useUi, useMagnetic } from "./ui";
import { useShell } from "@/lib/shell";
import { useDemoStore } from "@/lib/demo-store";
import { buildDashboardData } from "@/lib/dashboard-data";
import type { MapData } from "@/lib/types";

const KPI_ORDER: Kpi["key"][] = ["revenue", "orders", "customers", "conversion"];
export default function Dashboard({ map }: { map: MapData }) {
  const root = useRef<HTMLDivElement>(null);
  const reportBtn = useMagnetic<HTMLButtonElement>(0.28);
  const { notify } = useUi();
  const { query: q, period, setPeriod: setShellPeriod, statusFilter, setStatusFilter } = useShell();
  const demo = useDemoStore();
  const { orders: sourceOrders, products: sourceProducts, customers: sourceCustomers, saveOrder } = demo;
  const data = useMemo(() => buildDashboardData({ orders: sourceOrders, products: sourceProducts, customers: sourceCustomers }, map), [sourceOrders, sourceProducts, sourceCustomers, map]);

  const [ready, setReady] = useState(false);
  const [modal, setModal] = useState(false);

  const setPeriod = (p: Period) => {
    setShellPeriod(p);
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
      data.orders.filter(
        (o) =>
          statusFilter.includes(o.status) &&
          (!needle || o.customer.toLowerCase().includes(needle) || o.code.toLowerCase().includes(needle)),
      ),
    [data.orders, statusFilter, needle],
  );

  const onStatus = useCallback((id: string, status: OrderStatus) => {
    const existing = sourceOrders.find((order) => order.id === id);
    if (existing) saveOrder({ ...existing, status });
  }, [sourceOrders, saveOrder]);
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
      tl.fromTo('[data-intro="head"]', { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08 }, 0.1)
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

  const compare = PERIODS.find((p) => p.value === period)!.compare;

  return (
    <div ref={root} onPointerMove={onPointerMove} className="min-h-full">
      <div className="space-y-4 sm:space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 data-intro="head" className="text-[26px] font-extrabold leading-tight tracking-tight sm:text-[30px]">Sales Dashboard</h1>
            <p data-intro="head" className="mt-1 text-[13px] text-neutral-500">Explore your business performance with sample dashboard data.</p>
          </div>
          <button
            data-intro="head"
            ref={reportBtn}
            onClick={() => setModal(true)}
            className="sheen group flex h-10 items-center gap-2 rounded-xl bg-[#111] pl-2.5 pr-3.5 text-[13px] font-semibold text-white shadow-[0_10px_24px_-8px_rgba(0,0,0,0.35)] transition-shadow hover:shadow-[0_14px_32px_-6px_rgba(245,158,11,0.48)]"
          >
            <span className="grid h-6 w-6 place-items-center rounded-md bg-amber-500 text-black transition-transform duration-500 group-hover:rotate-90"><Plus size={15} strokeWidth={3} /></span>
            Create Report
          </button>
        </div>

        <section aria-label="Key business metrics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" style={{ perspective: 1200 }}>
          {kpis.map((k, i) => <KpiCard key={k.key} kpi={k} index={i} compare={compare} onExportSummary={exportSummary} />)}
        </section>

        <section aria-label="Revenue and category performance" className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(340px,1fr)]">
          <RevenueChart daily={data.daily} period={period} onPeriod={setPeriod} />
          <DonutChart categories={data.categories} period={period} onPeriod={setPeriod} />
        </section>

        <section aria-label="Products, orders and customer locations" className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-[1.1fr_1fr_.95fr]">
          <TopProducts products={products} query={needle} />
          <RecentOrders orders={visibleOrders} query={needle} onStatus={onStatus} />
          <div className="lg:col-span-2 2xl:col-span-1"><LocationMap map={data.map} locations={data.locations} period={period} onPeriod={setPeriod} /></div>
        </section>

        <section aria-label="Customer and sales performance" className="grid gap-4 xl:grid-cols-2">
          <RecentCustomers customers={data.customers} query={needle} />
          <SalesPerformance data={data} period={period} onPeriod={setPeriod} />
        </section>
      </div>

      {modal && (
        <ReportModal
          initialPeriod={period}
          data={data}
          onClose={() => {
            setModal(false);
          }}
        />
      )}

    </div>
  );
}
