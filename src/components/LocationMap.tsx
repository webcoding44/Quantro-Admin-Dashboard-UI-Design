"use client";

import { useMemo, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { PERIODS, type LocationStat, type MapData, type Period } from "@/lib/types";
import { int } from "@/lib/format";
import { CountUp, Select, useInViewOnce, useUi } from "./ui";

export default function LocationMap({
  map,
  locations,
  period,
  onPeriod,
}: {
  map: MapData;
  locations: LocationStat[];
  period: Period;
  onPeriod: (p: Period) => void;
}) {
  const { ready } = useUi();
  const [cardRef, seen] = useInViewOnce<HTMLDivElement>(0.15);
  const active = seen && ready;
  const [hover, setHover] = useState<string | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const clip = useRef<SVGRectElement>(null);
  const placed = useRef(false);

  const locs = useMemo(
    () => locations.filter((l) => l.period === period).sort((a, b) => b.customers - a.customers),
    [locations, period],
  );
  const maxC = locs[0]?.customers ?? 1;
  const total = locs.reduce((s, l) => s + l.customers, 0);
  const current = locs.find((l) => l.country === hover) ?? locs[0];

  const { base, heat } = useMemo(() => {
    const baseD: string[] = [];
    const levels: string[][] = [[], [], [], []];
    for (let i = 0; i < map.dots.length; i += 2) {
      const dx = map.dots[i];
      const dy = map.dots[i + 1];
      let h = 0;
      for (const l of locs) {
        const norm = Math.sqrt(l.customers / maxC);
        const sigma = 9 + 15 * norm;
        const d2 = (dx - l.x) ** 2 + (dy - l.y) ** 2;
        h = Math.max(h, norm * Math.exp(-d2 / (2 * sigma * sigma)));
      }
      const seg = `M${dx} ${dy}h.01`;
      if (h < 0.16) baseD.push(seg);
      else levels[Math.min(3, Math.floor(((h - 0.16) / 0.84) * 4))].push(seg);
    }
    return { base: baseD.join(""), heat: levels.map((l) => l.join("")) };
  }, [map, locs, maxC]);

  const HEAT_COLORS = ["#FBD38D", "#FBBF4A", "#F59E0B", "#E27D00"];

  useGSAP(
    () => {
      if (!active || !svg.current) return;
      placed.current = false;
      const tl = gsap.timeline();
      tl.fromTo(clip.current, { attr: { width: 0 } }, { attr: { width: map.width + 4 }, duration: 1.5, ease: "power2.inOut" })
        .fromTo("[data-heat]", { opacity: 0 }, { opacity: 1, duration: 0.9, stagger: 0.12, ease: "power1.out" }, 0.5)
        .fromTo(
          "[data-pin]",
          { scale: 0, transformOrigin: "50% 50%" },
          { scale: 1, duration: 0.7, stagger: 0.07, ease: "back.out(3)", transformOrigin: "50% 50%" },
          0.7,
        );
      gsap.fromTo(
        "[data-ring]",
        { scale: 0.6, opacity: 0.55, transformOrigin: "50% 50%" },
        {
          scale: 2.8,
          opacity: 0,
          duration: 2.2,
          repeat: -1,
          ease: "power1.out",
          delay: 1.4,
          stagger: { each: 0.3, repeat: -1 },
          transformOrigin: "50% 50%",
        },
      );
    },
    { dependencies: [active, period], scope: svg },
  );

  useGSAP(
    () => {
      if (!active || !tip.current || !current) return;
      gsap.to(tip.current, {
        left: `${(current.x / map.width) * 100}%`,
        top: `${(current.y / map.height) * 100}%`,
        opacity: 1,
        duration: placed.current ? 0.45 : 0,
        delay: placed.current ? 0 : 1.6,
        ease: "power3.out",
        overwrite: "auto",
      });
      placed.current = true;
    },
    { dependencies: [current?.country, active, period] },
  );

  return (
    <div
      id="sec-location"
      ref={cardRef}
      data-intro="card"
      className="spot min-h-0 rounded-[20px] border border-neutral-200/80 bg-white p-5 transition-shadow duration-300 hover:shadow-[0_20px_40px_-24px_rgba(0,0,0,0.25)] 2xl:p-3"
    >
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-100 text-amber-600">
            <MapPin size={18} strokeWidth={2.4} />
          </span>
          <h3 className="text-[15px] font-bold">Customers by Location</h3>
        </div>
        <Select<Period> compact value={period} onChange={onPeriod} options={PERIODS.map((p) => ({ value: p.value, label: p.label }))} />
      </div>

      <div className="relative z-10 mt-3 2xl:mt-2">
        <svg ref={svg} viewBox={`0 0 ${map.width} ${map.height}`} className="mx-auto h-auto w-full overflow-visible 2xl:h-[140px] 2xl:max-w-[270px]">
          <defs>
            <clipPath id="mapClip">
              <rect ref={clip} x="-2" y="-10" width={map.width + 4} height={map.height + 20} />
            </clipPath>
          </defs>
          <g clipPath="url(#mapClip)">
            <path d={base} stroke="#E7E5E4" strokeWidth="3.1" strokeLinecap="round" fill="none" />
            {heat.map((d, i) => (
              <path key={i} data-heat d={d} stroke={HEAT_COLORS[i]} strokeWidth="3.3" strokeLinecap="round" fill="none" />
            ))}
          </g>
          {locs.map((l) => {
            const r = 2.6 + 3.2 * Math.sqrt(l.customers / maxC);
            const on = current?.country === l.country;
            return (
              <g key={l.country} transform={`translate(${l.x} ${l.y})`}>
                <circle data-ring r={r + 1} fill="#F59E0B" opacity="0" pointerEvents="none" />
                <g
                  data-pin
                  className="cursor-pointer"
                  onPointerEnter={() => setHover(l.country)}
                  onPointerLeave={() => setHover(null)}
                >
                  <circle r={r + 7} fill="transparent" />
                  <circle r={on ? r + 1.4 : r} fill="#1a1a1a" stroke="white" strokeWidth="1.6" style={{ transition: "r .3s" }} />
                  <circle r={on ? 2 : 1.3} fill="#FFB020" style={{ transition: "r .3s" }} />
                </g>
              </g>
            );
          })}
        </svg>

        <div
          ref={tip}
          className="pointer-events-none absolute left-0 top-0 z-20 opacity-0"
        >
          {current && (
            <div className="-translate-x-1/2 -translate-y-[calc(100%+12px)] whitespace-nowrap rounded-xl bg-[#111] px-3 py-2 shadow-[0_10px_24px_-6px_rgba(0,0,0,0.5)]">
              <p className="text-[12px] font-bold leading-tight text-white">{current.country}</p>
              <p className="text-[11px] leading-tight text-neutral-400">{int(current.customers)} customers</p>
              <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-[#111]" />
            </div>
          )}
        </div>
      </div>

      <div className="relative z-10 mt-2 flex items-center justify-between text-[11px] text-neutral-400 2xl:mt-1 2xl:text-[10px]">
        <div className="flex items-center gap-2">
          Low
          <span className="h-1.5 w-20 rounded-full bg-gradient-to-r from-amber-200 via-amber-400 to-orange-600" />
          High
        </div>
        <span>
          <CountUp className="font-semibold text-neutral-700 tabular-nums" value={total} active={active} format={int} /> customers total
        </span>
      </div>
    </div>
  );
}
