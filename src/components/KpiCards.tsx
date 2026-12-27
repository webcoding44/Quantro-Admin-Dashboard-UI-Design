"use client";

import { useId, useRef, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  ChartColumn,
  EllipsisVertical,
  MousePointer2,
  ShoppingCart,
  Users,
} from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { int, money, smoothPath } from "@/lib/format";
import type { Kpi } from "@/lib/types";
import { CountUp, PopItem, Popover, useUi } from "./ui";

const META: Record<
  Kpi["key"],
  { label: string; icon: typeof ChartColumn; fmt: (n: number) => string; box: string }
> = {
  revenue: { label: "Total Revenue", icon: ChartColumn, fmt: (n) => money(n), box: "" },
  orders: {
    label: "Total Orders",
    icon: ShoppingCart,
    fmt: (n) => int(n),
    box: "bg-white text-neutral-700 border border-neutral-200",
  },
  customers: { label: "New Customers", icon: Users, fmt: (n) => int(n), box: "bg-amber-100 text-amber-600" },
  conversion: {
    label: "Conversion Rate",
    icon: MousePointer2,
    fmt: (n) => n.toFixed(1) + "%",
    box: "bg-orange-100 text-orange-600",
  },
};

function Sparkline({ data, dark, delay }: { data: number[]; dark: boolean; delay: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const W = 150;
  const H = 64;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const pts = data.map((v, i): [number, number] => [
    (i / (data.length - 1)) * W,
    H - 8 - ((v - min) / (max - min || 1)) * (H - 18),
  ]);
  const line = smoothPath(pts);
  const area = `${line}L${W},${H}L0,${H}Z`;
  const clip = useRef<SVGRectElement>(null);
  const key = data.join(",");

  useGSAP(
    () => {
      gsap.fromTo(
        clip.current,
        { attr: { width: 0 } },
        { attr: { width: W + 2 }, duration: 1.5, delay, ease: "power2.inOut" },
      );
    },
    { dependencies: [key] },
  );

  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-16 w-full overflow-visible xl:h-10" aria-hidden>
      <defs>
        <linearGradient id={`g${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFA81F" stopOpacity={dark ? 0.55 : 0.4} />
          <stop offset="100%" stopColor="#FFA81F" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`c${uid}`}>
          <rect ref={clip} x="0" y="-4" width={W + 2} height={H + 8} />
        </clipPath>
      </defs>
      <g clipPath={`url(#c${uid})`}>
        <path d={area} fill={`url(#g${uid})`} />
        <path
          d={line}
          fill="none"
          stroke="#F59E0B"
          strokeWidth="2.4"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="transition-[stroke-width] duration-300 group-hover:[stroke-width:3.4px]"
          style={{ filter: "drop-shadow(0 4px 6px rgba(245,158,11,.35))" }}
        />
      </g>
    </svg>
  );
}

export default function KpiCard({
  kpi,
  index,
  compare,
  onExportSummary,
}: {
  kpi: Kpi;
  index: number;
  compare: string;
  onExportSummary: () => void;
}) {
  const { notify } = useUi();
  const m = META[kpi.key];
  const Icon = m.icon;
  const dark = kpi.key === "revenue";
  const card = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const up = kpi.change >= 0;
  const delay = 0.75 + index * 0.09;

  const move = (e: React.PointerEvent) => {
    const el = card.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(el, {
      rotateY: px * 9,
      rotateX: -py * 9,
      y: -4,
      transformPerspective: 900,
      duration: 0.45,
      ease: "power2.out",
    });
  };
  const leave = () => {
    gsap.to(card.current, { rotateX: 0, rotateY: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.5)" });
  };

  return (
    <div
      data-intro="kpi"
      ref={card}
      onPointerMove={move}
      onPointerLeave={leave}
      className={`spot group min-h-0 rounded-[20px] border p-4 will-change-transform transition-shadow duration-300 hover:shadow-[0_22px_40px_-18px_rgba(0,0,0,0.35)] xl:p-3 ${menuOpen ? "z-50" : "z-0"} ${
        dark
          ? "spot-dark border-[#2a2a2a] bg-gradient-to-br from-[#1d1d1d] to-[#0e0e0e] text-white"
          : "border-neutral-200/80 bg-[#fafafa] text-neutral-900"
      }`}
    >
      <div className="relative z-10 flex items-start justify-between">
        <span
          className={`grid h-11 w-11 place-items-center rounded-xl transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110 xl:h-9 xl:w-9 ${
            dark ? "bg-[#2a2a2a] text-amber-400" : m.box
          }`}
        >
          <Icon size={20} strokeWidth={2.2} />
        </span>
        <Popover
          panelClassName="w-[190px]"
          onOpenChange={setMenuOpen}
          trigger={({ toggle }) => (
            <button
              onClick={toggle}
              aria-label={`More options for ${m.label}`}
              className={`rounded-lg p-1 transition-colors ${dark ? "text-neutral-400 hover:bg-white/10 hover:text-white" : "text-neutral-400 hover:bg-neutral-200/70 hover:text-neutral-800"}`}
            >
              <EllipsisVertical size={16} />
            </button>
          )}
        >
          {(close) => (
            <>
              <PopItem onClick={() => { notify(`${m.label}: viewing details`); close(); }}>View details</PopItem>
              <PopItem onClick={() => { onExportSummary(); close(); }}>Export summary</PopItem>
              <PopItem onClick={() => { notify(`${m.label} pinned to top`); close(); }}>Pin to top</PopItem>
            </>
          )}
        </Popover>
      </div>

      <div className="relative z-10 mt-3 flex items-end justify-between gap-2 xl:mt-2">
        <div className="min-w-0">
          <p className={`text-[13px] font-medium xl:text-xs ${dark ? "text-neutral-300" : "text-neutral-500"}`}>{m.label}</p>
          <p className="mt-1 text-[28px] font-bold leading-none tracking-tight tabular-nums xl:text-[23px]">
            <CountUp value={kpi.value} format={m.fmt} delay={delay} duration={1.8} />
          </p>
          <p className="mt-3 flex items-center gap-1 text-[11px] font-medium whitespace-nowrap xl:mt-2 xl:text-[10px]">
            <span
              className={`inline-flex items-center gap-0.5 font-semibold ${
                up ? (dark ? "text-emerald-400" : "text-emerald-600") : dark ? "text-rose-400" : "text-rose-500"
              }`}
            >
              {up ? <ArrowUpRight size={13} strokeWidth={2.6} /> : <ArrowDownRight size={13} strokeWidth={2.6} />}
              {up ? "" : "-"}
              {Math.abs(kpi.change)}%
            </span>
            <span className={dark ? "text-neutral-500" : "text-neutral-400"}>from {compare}</span>
          </p>
        </div>
        <div className="w-[44%] max-w-[150px] shrink-0 transition-transform duration-500 group-hover:scale-[1.06] xl:max-w-[120px]">
          <Sparkline data={kpi.spark} dark={dark} delay={delay} />
        </div>
      </div>
    </div>
  );
}
