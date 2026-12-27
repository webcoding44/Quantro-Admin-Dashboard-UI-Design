"use client";

import { useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, ChartColumn, CircleDollarSign, ShoppingCart, WalletCards } from "lucide-react";
import { useShell } from "@/lib/shell";
import { RANGE_BOUNDS, int, money, smoothPath } from "@/lib/format";
import { type Period, PERIODS } from "@/lib/types";
import { buildDashboardData } from "@/lib/dashboard-data";
import { useDemoStore } from "@/lib/demo-store";
import TopProducts from "@/components/TopProducts";
import DonutChart from "@/components/DonutChart";
import { PageHeading, SelectField, StatCard } from "./ui";

const CHANNELS = [{ name: "Online store", share: 52, color: "#F59E0B" }, { name: "Marketplace", share: 31, color: "#202020" }, { name: "Direct sales", share: 17, color: "#A3A3A3" }];

export default function AnalyticsPage() {
  const demo = useDemoStore();
  const { orders: sourceOrders, products: sourceProducts, customers } = demo;
  const dashboard = useMemo(() => buildDashboardData({ orders: sourceOrders, products: sourceProducts, customers }), [sourceOrders, sourceProducts, customers]);
  const { period, setPeriod, query } = useShell();
  const metrics = dashboard.kpis.filter((item) => item.period === period);
  const revenue = metrics.find((item) => item.key === "revenue")?.value ?? 0;
  const orders = metrics.find((item) => item.key === "orders")?.value ?? 0;
  const profit = Math.round(revenue * 0.34);
  const daily = dashboard.daily.filter((item) => item.day >= RANGE_BOUNDS[period][0] && item.day <= RANGE_BOUNDS[period][1]);
  const comparison = period === "this"
    ? { amount: dashboard.kpis.find((item) => item.period === "last" && item.key === "revenue")?.value ?? 0, label: "Last month" }
    : period === "last"
      ? { amount: 68700, label: "Prior month" }
      : { amount: 18574, label: "Previous 7 days" };
  const change = comparison.amount ? (revenue - comparison.amount) / comparison.amount * 100 : 0;
  const products = dashboard.products.filter((item) => !query || item.name.toLowerCase().includes(query.toLowerCase()));

  return <div className="space-y-5">
    <PageHeading title="Analytics" description="Understand the trends driving your store's performance." action={<SelectField aria-label="Analytics date range" value={period} onChange={(event) => setPeriod(event.target.value as Period)} className="w-auto min-w-36"><PeriodOptions /></SelectField>} />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Total Revenue" value={money(revenue)} note="12.5% vs. previous period" icon={CircleDollarSign} />
      <StatCard label="Total Profit" value={money(profit)} note="34% sample margin" icon={WalletCards} tone="green" />
      <StatCard label="Total Orders" value={int(orders)} note="8.4% vs. previous period" icon={ShoppingCart} tone="blue" />
      <StatCard label="Average Order Value" value={money(orders ? revenue / orders : 0)} note="Across the selected period" icon={ChartColumn} tone="violet" />
    </div>

    <div className="grid gap-4 xl:grid-cols-2">
      <TrendChart title="Revenue trends" data={daily.map((item) => item.revenue)} labels={daily.map((item) => item.day)} format={money} color="#F59E0B" />
      <TrendChart title="Orders trends" data={daily.map((item) => item.orders)} labels={daily.map((item) => item.day)} format={(value) => `${int(value)} orders`} color="#252525" />
    </div>

    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(320px,.9fr)]">
      <section className="rounded-[20px] border border-neutral-200 bg-white p-5"><h2 className="text-sm font-bold">Sales by channel</h2><p className="mt-1 text-xs text-neutral-500">Revenue share for the selected period</p><div className="mt-5 space-y-4">{CHANNELS.map((channel) => <div key={channel.name}><div className="mb-1.5 flex justify-between text-xs"><span className="font-medium text-neutral-600">{channel.name}</span><span className="font-semibold text-neutral-800">{money(revenue * channel.share / 100)} · {channel.share}%</span></div><div className="h-2 overflow-hidden rounded-full bg-neutral-100"><div className="h-full rounded-full" style={{ width: `${channel.share}%`, backgroundColor: channel.color }} /></div></div>)}</div></section>
      <DonutChart categories={dashboard.categories} period={period} onPeriod={setPeriod} />
    </div>

    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(300px,.8fr)]">
      <section className="rounded-[20px] border border-neutral-200 bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-sm font-bold">Revenue comparison over time</h2><p className="mt-1 text-xs text-neutral-500">Selected period compared with {comparison.label.toLowerCase()}</p></div><div className="text-right"><p className="text-[10px] text-neutral-400">Change</p><p className={`flex items-center justify-end gap-1 text-sm font-bold ${change >= 0 ? "text-emerald-600" : "text-rose-600"}`}>{change >= 0 ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}{comparison.amount ? `${change >= 0 ? "+" : ""}${change.toFixed(1)}%` : "—"}</p></div></div><div className="mt-5 grid grid-cols-2 gap-3"><CompareBar label={PERIODS.find((item) => item.value === period)!.label} amount={revenue} max={Math.max(revenue, comparison.amount)} /><CompareBar label={comparison.label} amount={comparison.amount} max={Math.max(revenue, comparison.amount)} muted /></div></section>
      <TopProducts products={products} query={query} />
    </div>
  </div>;
}

function PeriodOptions() { return <>{PERIODS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</>; }

function CompareBar({ label, amount, max, muted = false }: { label: string; amount: number; max: number; muted?: boolean }) {
  return <div className="rounded-xl bg-neutral-50 p-3"><div className="flex justify-between gap-2 text-[11px]"><span className="text-neutral-500">{label}</span><span className="font-bold tabular-nums text-neutral-800">{money(amount)}</span></div><div className="mt-3 h-2 rounded-full bg-neutral-200"><div className={`h-full rounded-full ${muted ? "bg-neutral-400" : "bg-amber-500"}`} style={{ width: `${max ? amount / max * 100 : 0}%` }} /></div></div>;
}

function TrendChart({ title, data, labels, format, color }: { title: string; data: number[]; labels: string[]; format: (value: number) => string; color: string }) {
  const [active, setActive] = useState<number | null>(null);
  const values = data.length ? data : [0];
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const width = 680;
  const height = 190;
  const points = values.map((value, index): [number, number] => [18 + index / Math.max(values.length - 1, 1) * (width - 36), 12 + (max - value) / Math.max(1, max - min) * (height - 34)]);
  const path = smoothPath(points);
  const selected = active ?? values.length - 1;
  const selectedPoint = points[selected];
  const step = Math.max(1, Math.ceil(values.length / 7));
  return <section className="rounded-[20px] border border-neutral-200 bg-white p-5"><div className="flex items-start justify-between gap-3"><div><h2 className="text-sm font-bold">{title}</h2><p className="mt-1 text-xs text-neutral-500">Daily sample performance</p></div><span className="mt-1 h-2.5 w-2.5 rounded-full" style={{ background: color }} /></div><div className="relative mt-4"><svg viewBox={`0 0 ${width} ${height}`} className="h-[170px] w-full overflow-visible" role="img" aria-label={`${title} line chart`}><defs><linearGradient id={`fill-${title.replaceAll(" ", "-")}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity=".18" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs>{[0, 1, 2, 3].map((tick) => <line key={tick} x1="18" x2={width - 18} y1={18 + tick * 42} y2={18 + tick * 42} stroke="#e5e5e5" strokeDasharray="3 5" />)}{path && <path d={`${path}L${width - 18},${height - 22}L18,${height - 22}Z`} fill={`url(#fill-${title.replaceAll(" ", "-")})`} />}{path && <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />}{selectedPoint && <><line x1={selectedPoint[0]} x2={selectedPoint[0]} y1="12" y2={height - 22} stroke={color} strokeDasharray="3 4" opacity=".6" /><circle cx={selectedPoint[0]} cy={selectedPoint[1]} r="5" fill={color} stroke="white" strokeWidth="2" /></>}{values.map((value, index) => <rect key={`${labels[index]}-${index}`} x={points[index][0] - 5} y="10" width="10" height={height - 32} fill="transparent" onPointerEnter={() => setActive(index)} onPointerLeave={() => setActive(null)}><title>{`${labels[index] ?? ""}: ${format(value)}`}</title></rect>)}</svg>{selectedPoint && <div className="pointer-events-none absolute rounded-lg bg-[#151515] px-2.5 py-1.5 text-[10px] font-semibold text-white shadow-lg" style={{ left: `${selectedPoint[0] / width * 100}%`, top: `${selectedPoint[1] / height * 100}%`, transform: "translate(-50%, -125%)" }}>{labels[selected] ? new Date(`${labels[selected]}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : ""}: {format(values[selected])}</div>}</div><div className="flex justify-between text-[10px] text-neutral-400">{labels.filter((_, index) => index % step === 0 || index === labels.length - 1).map((label) => <span key={label}>{label.slice(5)}</span>)}</div></section>;
}
