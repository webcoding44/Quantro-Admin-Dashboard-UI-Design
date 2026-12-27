"use client";

import { ArrowDownRight, ArrowUpRight, ChartNoAxesCombined } from "lucide-react";
import { PERIODS, type DashboardData, type Period } from "@/lib/types";
import { int, money } from "@/lib/format";
import { Select } from "./ui";

const CHANNELS = [
  { name: "Online store", share: 52, color: "#F59E0B" },
  { name: "Marketplace", share: 31, color: "#252525" },
  { name: "Direct sales", share: 17, color: "#D4D4D8" },
];

export default function SalesPerformance({ data, period, onPeriod }: { data: DashboardData; period: Period; onPeriod: (value: Period) => void }) {
  const metrics = data.kpis.filter((item) => item.period === period);
  const revenue = metrics.find((item) => item.key === "revenue")?.value ?? 0;
  const orderCount = metrics.find((item) => item.key === "orders")?.value ?? 0;
  const customers = metrics.find((item) => item.key === "customers")?.value ?? 0;
  const conversion = metrics.find((item) => item.key === "conversion")?.value ?? 0;
  const conversionChange = metrics.find((item) => item.key === "conversion")?.change ?? 0;
  const averageOrder = orderCount ? revenue / orderCount : 0;

  return (
    <section className="spot rounded-[20px] border border-neutral-200/80 bg-white p-5 transition-shadow hover:shadow-[0_20px_40px_-24px_rgba(0,0,0,.25)] 2xl:p-4" aria-labelledby="sales-performance-title">
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-100 text-amber-600"><ChartNoAxesCombined size={18} strokeWidth={2.3} /></span>
          <div><h2 id="sales-performance-title" className="text-[15px] font-bold">Sales Performance</h2><p className="text-[11px] text-neutral-400">Channel mix and key indicators</p></div>
        </div>
        <Select<Period> compact value={period} onChange={onPeriod} options={PERIODS.map((item) => ({ value: item.value, label: item.label }))} />
      </div>

      <div className="relative z-10 mt-5 grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(160px,.9fr)]">
        <div className="space-y-3.5">
          {CHANNELS.map((channel) => (
            <div key={channel.name}>
              <div className="mb-1.5 flex items-center justify-between text-xs"><span className="font-medium text-neutral-600">{channel.name}</span><span className="font-semibold tabular-nums text-neutral-900">{money(revenue * channel.share / 100)}</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-neutral-100"><div className="h-full rounded-full" style={{ width: `${channel.share}%`, backgroundColor: channel.color }} /></div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <Metric label="Avg. order value" value={money(averageOrder)} positive />
          <Metric label="Conversion" value={`${conversion.toFixed(1)}%`} positive={conversionChange >= 0} />
          <Metric label="Orders" value={int(orderCount)} positive />
          <Metric label="New customers" value={int(customers)} positive />
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value, positive }: { label: string; value: string; positive: boolean }) {
  const Change = positive ? ArrowUpRight : ArrowDownRight;
  return <div className="rounded-xl border border-neutral-100 bg-neutral-50/80 p-3"><p className="text-[10px] font-medium leading-tight text-neutral-500">{label}</p><p className="mt-1.5 truncate text-sm font-bold tabular-nums text-neutral-900">{value}</p><Change size={13} className={`mt-1 ${positive ? "text-emerald-600" : "text-rose-500"}`} /></div>;
}
