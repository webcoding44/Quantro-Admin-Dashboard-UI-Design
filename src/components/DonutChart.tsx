"use client";

import { useMemo, useRef, useState } from "react";
import { ChartPie } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { PERIODS, type CategorySale, type Period } from "@/lib/types";
import { kfmt, money } from "@/lib/format";
import { CountUp, Select, useInViewOnce, useUi } from "./ui";

const R = 52;
const C = 2 * Math.PI * R;
const GAP = 3;
const SW = 24;

export default function DonutChart({
  categories,
  period,
  onPeriod,
}: {
  categories: CategorySale[];
  period: Period;
  onPeriod: (p: Period) => void;
}) {
  const { ready } = useUi();
  const [cardRef, seen] = useInViewOnce<HTMLDivElement>(0.15);
  const active = seen && ready;
  const [hover, setHover] = useState<number | null>(null);
  const segs = useRef<(SVGCircleElement | null)[]>([]);

  const items = useMemo(() => {
    const list = categories.filter((c) => c.period === period).sort((a, b) => a.position - b.position);
    const total = list.reduce((s, c) => s + c.amount, 0);
    const mapped = list.reduce<{ items: (CategorySale & { pct: number; start: number; len: number })[]; offset: number }>(
      (acc, c) => {
        const len = (c.amount / total) * C;
        return {
          offset: acc.offset + len,
          items: [...acc.items, { ...c, pct: Math.round((c.amount / total) * 100), start: acc.offset, len }],
        };
      },
      { items: [], offset: 0 },
    );
    return {
      total,
      list: mapped.items,
    };
  }, [categories, period]);

  // sequential sweep draw-in
  useGSAP(
    () => {
      if (!active) return;
      const o = { t: 0 };
      const apply = () => {
        items.list.forEach((s, i) => {
          const el = segs.current[i];
          if (!el) return;
          const vis = Math.max(0, Math.min(s.len, o.t * C - s.start));
          const shown = Math.max(0, vis - (vis >= s.len ? GAP : 0));
          el.setAttribute("stroke-dasharray", `${shown} ${C - shown}`);
        });
      };
      apply();
      gsap.fromTo(o, { t: 0 }, { t: 1, duration: 1.7, ease: "power3.inOut", onUpdate: apply });
    },
    { dependencies: [active, period] },
  );

  // hover emphasis
  useGSAP(
    () => {
      segs.current.forEach((el, i) => {
        if (!el) return;
        const on = hover === i;
        gsap.to(el, {
          attr: { "stroke-width": on ? SW + 10 : SW },
          opacity: hover === null || on ? 1 : 0.32,
          duration: 0.4,
          ease: "back.out(2)",
        });
      });
    },
    { dependencies: [hover, period] },
  );

  const h = hover !== null ? items.list[hover] : null;

  return (
    <div
      id="sec-category"
      ref={cardRef}
      data-intro="card"
      className="spot min-h-0 rounded-[20px] border border-neutral-200/80 bg-white p-5 transition-shadow duration-300 hover:shadow-[0_20px_40px_-24px_rgba(0,0,0,0.25)] 2xl:p-3"
    >
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-100 text-amber-600">
            <ChartPie size={18} strokeWidth={2.4} />
          </span>
          <h3 className="text-[15px] font-bold">Sales by Category</h3>
        </div>
        <Select<Period> compact value={period} onChange={onPeriod} options={PERIODS.map((p) => ({ value: p.value, label: p.label }))} />
      </div>

      <div className="relative z-10 mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-4 sm:flex-nowrap 2xl:mt-2 2xl:gap-x-3">
        <div className="relative h-[184px] w-[184px] shrink-0 2xl:h-[128px] 2xl:w-[128px]">
          <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90 overflow-visible">
            <circle cx="100" cy="100" r={R} fill="none" stroke="#f4f4f5" strokeWidth={SW} />
            {items.list.map((s, i) => (
              <circle
                key={s.name + period}
                ref={(el) => {
                  segs.current[i] = el;
                }}
                cx="100"
                cy="100"
                r={R}
                fill="none"
                stroke={s.color}
                strokeWidth={SW}
                strokeDasharray={`${Math.max(s.len - GAP, 0)} ${C}`}
                strokeDashoffset={-s.start}
                className="cursor-pointer"
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
              />
            ))}
          </svg>
          <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
            <div>
              {h ? (
                <>
                  <p className="text-[11px] font-medium text-neutral-400">{h.name}</p>
                  <p className="max-w-full whitespace-nowrap text-[clamp(12px,1vw,16px)] font-bold leading-tight tabular-nums">{money(h.amount)}</p>
                  <p className="text-[11px] font-semibold text-amber-600">{h.pct}% of sales</p>
                </>
              ) : (
                <>
                  <p className="max-w-full whitespace-nowrap text-[clamp(12px,1vw,16px)] font-extrabold leading-tight tracking-tight tabular-nums">
                    <CountUp value={items.total} active={active} format={kfmt} duration={1.8} />
                  </p>
                  <p className="text-[11px] font-medium text-neutral-400">Total Sales</p>
                </>
              )}
            </div>
          </div>
        </div>

        <ul className="w-full min-w-[150px] space-y-0.5 sm:w-auto sm:flex-1">
          {items.list.map((s, i) => (
            <li
              key={s.name}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
              className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-[12.5px] transition-all duration-300 ${
                hover === i ? "translate-x-1 bg-neutral-100" : hover !== null ? "opacity-50" : ""
              }`}
            >
              <span className="h-2.5 w-2.5 rounded-full ring-2 ring-white" style={{ background: s.color, boxShadow: `0 0 0 1px ${s.color}33` }} />
              <span className="flex-1 font-medium text-neutral-700">{s.name}</span>
              <span className="font-semibold tabular-nums text-neutral-900">{s.pct}%</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
