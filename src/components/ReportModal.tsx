"use client";

import { useRef, useState } from "react";
import { Download, FileSpreadsheet, Package, PieChart, Receipt, TrendingUp, X } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { downloadCsv } from "@/lib/csv";
import { PERIODS, type DashboardData, type Period } from "@/lib/types";
import { Segmented, useUi } from "./ui";

const TYPES = [
  { value: "revenue", label: "Revenue & orders", desc: "Daily revenue and order counts", icon: TrendingUp },
  { value: "orders", label: "Orders", desc: "Every order with status", icon: Receipt },
  { value: "products", label: "Products", desc: "Top selling products & growth", icon: Package },
  { value: "summary", label: "Summary", desc: "KPIs and category breakdown", icon: PieChart },
] as const;

const RANGES: Record<Period, { from: string; to: string }> = {
  this: { from: "2023-12-01", to: "2023-12-31" },
  last: { from: "2023-11-01", to: "2023-11-30" },
  week: { from: "2023-12-25", to: "2023-12-31" },
};

export default function ReportModal({
  onClose,
  initialPeriod,
  data,
}: {
  onClose: () => void;
  initialPeriod: Period;
  data: DashboardData;
}) {
  const { notify } = useUi();
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [type, setType] = useState<(typeof TYPES)[number]["value"]>("revenue");
  const [period, setPeriod] = useState<Period>(initialPeriod);
  const [busy, setBusy] = useState(false);
  const [pct, setPct] = useState(0);

  useGSAP(
    () => {
      gsap.fromTo(root.current, { opacity: 0 }, { opacity: 1, duration: 0.3 });
      gsap.fromTo(panel.current, { y: 60, scale: 0.92, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.6, ease: "back.out(1.6)" });
      gsap.fromTo("[data-opt]", { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.06, delay: 0.2, ease: "power3.out" });
    },
    { scope: root },
  );

  const close = () => {
    gsap.to(panel.current, { y: 30, scale: 0.95, opacity: 0, duration: 0.25, ease: "power2.in" });
    gsap.to(root.current, { opacity: 0, duration: 0.3, onComplete: onClose });
  };

  const generate = async () => {
    setBusy(true);
    const o = { p: 0 };
    const anim = gsap.to(o, {
      p: 100,
      duration: 1.6,
      ease: "power1.inOut",
      onUpdate: () => setPct(Math.round(o.p)),
    });
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      let header: string[];
      let rows: unknown[][];
      if (type === "orders") {
        header = ["Order", "Customer", "Amount (USD)", "Status"];
        rows = data.orders.map((order) => [order.code, order.customer, order.amount, order.status]);
      } else if (type === "products") {
        header = ["Product", "Orders", "Revenue (USD)", "Growth (%)"];
        rows = data.products.map((product) => [product.name, product.orders, product.revenue, product.growth]);
      } else if (type === "summary") {
        header = ["Section", "Name", "Value", "Change (%)"];
        rows = [
          ...data.kpis
            .filter((kpi) => kpi.period === period)
            .map((kpi) => ["KPI", kpi.key, kpi.value, kpi.change]),
          ...data.categories
            .filter((category) => category.period === period)
            .map((category) => ["Category", category.name, category.amount, ""]),
        ];
      } else {
        header = ["Date", "Revenue (USD)", "Orders"];
        rows = data.daily
          .filter((day) => day.day >= RANGES[period].from && day.day <= RANGES[period].to)
          .map((day) => [day.day, day.revenue, day.orders]);
      }
      downloadCsv(`quantro-${type}-${period}.csv`, header, rows);
      anim.progress(1);
      notify("Report generated and downloaded");
      close();
    } catch {
      anim.kill();
      setBusy(false);
      setPct(0);
      notify("Failed to generate the report");
    }
  };

  return (
    <div
      ref={root}
      onMouseDown={(e) => e.target === e.currentTarget && !busy && close()}
      className="fixed inset-0 z-[70] grid place-items-center bg-black/60 p-4 opacity-0 backdrop-blur-md"
    >
      <div
        ref={panel}
        className="relative w-full max-w-[520px] overflow-hidden rounded-[28px] border border-neutral-200 bg-white p-6 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.6)]"
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-amber-300/30 blur-3xl" />
        <div className="relative flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold">Create report</h2>
            <p className="mt-1 text-[13px] text-neutral-500">Choose what to export from your dashboard data.</p>
          </div>
          <button onClick={close} disabled={busy} className="rounded-xl p-2 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-900" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="relative mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {TYPES.map((t) => {
            const on = t.value === type;
            return (
              <button
                key={t.value}
                data-opt
                onClick={() => setType(t.value)}
                className={`group flex items-start gap-3 rounded-2xl border p-3 text-left transition-all duration-300 hover:-translate-y-0.5 ${
                  on ? "border-amber-400 bg-amber-50 shadow-[0_8px_24px_-10px_rgba(245,158,11,0.6)]" : "border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50"
                }`}
              >
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors ${on ? "bg-amber-500 text-black" : "bg-neutral-100 text-neutral-500 group-hover:text-amber-600"}`}>
                  <t.icon size={17} />
                </span>
                <span>
                  <span className="block text-[13px] font-semibold">{t.label}</span>
                  <span className="block text-[11px] leading-snug text-neutral-500">{t.desc}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div data-opt className="relative mt-5 flex flex-wrap items-center justify-between gap-3">
          <Segmented<Period> value={period} onChange={setPeriod} options={PERIODS.map((p) => ({ value: p.value, label: p.label }))} />
          <span className="flex items-center gap-1.5 rounded-lg bg-neutral-100 px-2.5 py-1.5 text-[11px] font-semibold text-neutral-600">
            <FileSpreadsheet size={13} /> CSV
          </span>
        </div>

        <div className="relative mt-6 flex items-center gap-3">
          <button
            onClick={close}
            disabled={busy}
            className="h-11 rounded-xl border border-neutral-200 px-5 text-[13px] font-semibold text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={generate}
            disabled={busy}
            className="sheen relative h-11 flex-1 overflow-hidden rounded-xl bg-[#111] text-[13px] font-semibold text-white transition-transform active:scale-[0.98]"
          >
            <span ref={bar} className="absolute inset-y-0 left-0 bg-amber-500" style={{ width: `${pct}%` }} />
            <span className="relative flex items-center justify-center gap-2">
              <Download size={15} />
              {busy ? `Generating… ${pct}%` : "Generate & download"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
