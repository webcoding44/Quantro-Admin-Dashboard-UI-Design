"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChartColumn } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { RANGE_BOUNDS, dayLabel, int, kfmt, money, niceScale, smoothPath } from "@/lib/format";
import { PERIODS, type DailyStat, type Period } from "@/lib/types";
import { Segmented, Select, useInViewOnce, useUi } from "./ui";

type Metric = "revenue" | "orders";
const H = 250;
const PAD = { l: 46, r: 14, t: 18, b: 32 };

export default function RevenueChart({
  daily,
  period,
  onPeriod,
}: {
  daily: DailyStat[];
  period: Period;
  onPeriod: (p: Period) => void;
}) {
  const { ready } = useUi();
  const [cardRef, seen] = useInViewOnce<HTMLDivElement>(0.15);
  const active = seen && ready;
  const [metric, setMetric] = useState<Metric>("revenue");
  const [hover, setHover] = useState<number | null>(null);
  const [W, setW] = useState(720);
  const plot = useRef<HTMLDivElement>(null);
  const clip = useRef<SVGRectElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const cursor = useRef<SVGLineElement>(null);
  const dot = useRef<SVGGElement>(null);
  const cursorGroup = useRef<SVGGElement>(null);
  const placed = useRef(false);

  const rows = useMemo(() => {
    const [a, b] = RANGE_BOUNDS[period];
    return daily.filter((d) => d.day >= a && d.day <= b);
  }, [daily, period]);

  const values = rows.map((r) => r[metric]);
  const { top, step } = useMemo(() => niceScale(Math.max(...values) * 1.08, 4), [values.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  const x = (i: number) => PAD.l + (i / Math.max(rows.length - 1, 1)) * iw;
  const y = (v: number) => PAD.t + ih - (v / top) * ih;
  const pts = values.map((v, i): [number, number] => [x(i), y(v)]);
  const line = smoothPath(pts);
  const area = `${line}L${x(rows.length - 1)},${PAD.t + ih}L${x(0)},${PAD.t + ih}Z`;
  const peak = values.indexOf(Math.max(...values));
  const idx = hover ?? peak;

  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const fmtTick = (v: number) => (metric === "revenue" ? (v === 0 ? "$0" : kfmt(v)) : String(v));
  const fmtVal = (v: number) => (metric === "revenue" ? money(v) : `${int(v)} orders`);

  const lastIdx = rows.length - 1;
  const xLabels = rows
    .map((r, i) => ({ r, i, d: Number(r.day.slice(-2)) }))
    .filter(({ i, d }) =>
      rows.length <= 10 ? true : i === lastIdx || (i < lastIdx - 1 && (d === 1 || d % 5 === 0)),
    );

  // responsive width
  useEffect(() => {
    const el = plot.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(300, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // draw-in reveal whenever data (period / metric) changes
  useGSAP(
    () => {
      if (!active) return;
      placed.current = false;
      gsap.killTweensOf([clip.current, cursorGroup.current, tip.current]);
      gsap.set([cursorGroup.current, tip.current], { opacity: 0 });
      gsap
        .timeline()
        .fromTo(
          clip.current,
          { attr: { width: 0 } },
          { attr: { width: W + 4 }, duration: 1.6, ease: "power2.inOut" },
        )
        .to([cursorGroup.current, tip.current], { opacity: 1, duration: 0.5, ease: "power2.out" }, ">-0.35");
    },
    { dependencies: [active, period, metric] },
  );

  // move cursor + tooltip
  useGSAP(
    () => {
      if (!active || !tip.current) return;
      const px = x(idx);
      const py = y(values[idx]);
      const d = placed.current ? 0.35 : 0;
      gsap.to(dot.current, { x: px, y: py, duration: d, ease: "power3.out", overwrite: "auto" });
      gsap.to(cursor.current, { x: px, attr: { y1: py + 8 }, duration: d, ease: "power3.out", overwrite: "auto" });
      gsap.to(tip.current, {
        x: Math.min(Math.max(px, 52), W - 52),
        y: py - 14,
        duration: d,
        ease: "power3.out",
        overwrite: "auto",
      });
      placed.current = true;
    },
    { dependencies: [idx, W, active, period, metric] },
  );

  const onMove = (e: React.PointerEvent) => {
    const r = plot.current!.getBoundingClientRect();
    const rel = (e.clientX - r.left - PAD.l) / iw;
    setHover(Math.min(rows.length - 1, Math.max(0, Math.round(rel * (rows.length - 1)))));
  };

  const rangeText = PERIODS.find((p) => p.value === period)!.range.replace(/^(\d+ \w+) \d{4}/, "$1");

  return (
    <div
      id="sec-revenue"
      ref={cardRef}
      data-intro="card"
      className="spot group/card rounded-[20px] border border-neutral-200/80 bg-white p-5 shadow-[0_1px_0_rgba(0,0,0,0.02)] transition-shadow duration-300 hover:shadow-[0_20px_40px_-24px_rgba(0,0,0,0.25)]"
    >
      <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-100 text-amber-600">
            <ChartColumn size={18} strokeWidth={2.4} />
          </span>
          <div>
            <h3 className="text-[15px] font-bold leading-tight">Revenue Overview</h3>
            <p className="mt-0.5 text-[11px] text-neutral-400">
              Total revenue and orders from {rangeText}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Segmented<Metric>
            value={metric}
            onChange={setMetric}
            options={[
              { value: "revenue", label: "Revenue" },
              { value: "orders", label: "Orders" },
            ]}
          />
          <Select<Period> compact value={period} onChange={onPeriod} options={PERIODS.map((p) => ({ value: p.value, label: p.label }))} />
        </div>
      </div>

      <div ref={plot} className="relative z-10 mt-3 select-none" style={{ height: H }}>
        <svg width={W} height={H} className="absolute inset-0 overflow-visible">
          <defs>
            <linearGradient id="revArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFA81F" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#FFA81F" stopOpacity="0.02" />
            </linearGradient>
            <clipPath id="revClip">
              <rect ref={clip} x="0" y="-10" width={W + 4} height={H + 20} />
            </clipPath>
          </defs>

          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke="#ececec" strokeDasharray={t === 0 ? undefined : "3 5"} />
              <text x={PAD.l - 10} y={y(t) + 3.5} textAnchor="end" className="fill-neutral-400 text-[10px] font-medium">
                {fmtTick(t)}
              </text>
            </g>
          ))}
          {xLabels.map(({ r, i }) => (
            <text key={r.day} x={x(i)} y={H - 8} textAnchor="middle" className="fill-neutral-400 text-[10px] font-medium">
              {dayLabel(r.day)}
            </text>
          ))}

          <g clipPath="url(#revClip)">
            <path d={area} fill="url(#revArea)" />
            <path d={line} fill="none" stroke="#F5A524" strokeWidth="2.6" strokeLinecap="round" style={{ filter: "drop-shadow(0 6px 8px rgba(245,158,11,.3))" }} />
          </g>

          <g ref={cursorGroup} opacity="0">
            <line ref={cursor} x1="0" x2="0" y1="0" y2={PAD.t + ih} stroke="#F5A524" strokeOpacity=".55" strokeDasharray="3 4" />
          </g>
          <g ref={dot} opacity={active ? 1 : 0}>
            <circle r="11" fill="#F59E0B" fillOpacity=".18" />
            <circle r="5.5" fill="#F59E0B" stroke="white" strokeWidth="2.5" />
          </g>

          <rect
            x={PAD.l - 6}
            y="0"
            width={iw + 12}
            height={H - PAD.b + 10}
            fill="transparent"
            className="cursor-crosshair"
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
          />
        </svg>

        <div
          ref={tip}
          className="pointer-events-none absolute left-0 top-0 z-20 opacity-0"
          style={{ marginLeft: 0 }}
        >
          <div className="-translate-x-1/2 -translate-y-full whitespace-nowrap rounded-xl bg-[#111] px-3 py-1.5 text-center shadow-[0_10px_24px_-6px_rgba(0,0,0,0.5)]">
            <p className="text-[13px] font-bold leading-tight text-white tabular-nums">{fmtVal(values[idx] ?? 0)}</p>
            <p className="text-[10px] leading-tight text-neutral-400">{rows[idx] ? dayLabel(rows[idx].day) : ""}</p>
            <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-[#111]" />
          </div>
        </div>
      </div>
    </div>
  );
}
