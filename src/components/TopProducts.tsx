"use client";

import { useRef, useState } from "react";
import { ArrowRight, ArrowDownRight, ArrowUpRight, SearchX, ShoppingBag } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { int, money } from "@/lib/format";
import type { Product } from "@/lib/types";

export default function TopProducts({ products, query }: { products: Product[]; query: string }) {
  const [expanded, setExpanded] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const shown = expanded ? products : products.slice(0, 4);
  const max = Math.max(...products.map((p) => p.revenue), 1);

  useGSAP(
    () => {
      const extra = gsap.utils.toArray<HTMLElement>("[data-extra]", body.current);
      if (expanded && extra.length) {
        gsap.fromTo(extra, { opacity: 0, y: -14, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.07, ease: "back.out(1.6)" });
      }
    },
    { dependencies: [expanded], scope: body },
  );

  // re-animate rows when the search filter changes
  useGSAP(
    () => {
      const rows = gsap.utils.toArray<HTMLElement>("[data-row]", body.current);
      if (query && rows.length) gsap.fromTo(rows, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.35, stagger: 0.04, ease: "power2.out" });
    },
    { dependencies: [query], scope: body },
  );

  return (
    <div
      id="sec-products"
      data-intro="card"
      className="spot min-h-0 rounded-[20px] border border-neutral-200/80 bg-white p-5 transition-shadow duration-300 hover:shadow-[0_20px_40px_-24px_rgba(0,0,0,0.25)] 2xl:p-3"
    >
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-100 text-amber-600">
            <ShoppingBag size={18} strokeWidth={2.4} />
          </span>
          <h3 className="text-[15px] font-bold">Top Selling Products</h3>
        </div>
        <button
          onClick={() => setExpanded((v) => !v)}
          className="group flex items-center gap-1 text-xs font-semibold text-neutral-800 transition-colors hover:text-amber-600"
        >
          {expanded ? "Show less" : "View All"}
          <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
        </button>
      </div>

      <div ref={body} className="relative z-10 mt-4 2xl:mt-2">
        <div className="grid grid-cols-[1fr_52px_74px_58px] gap-2 rounded-lg bg-neutral-50 px-3 py-2 text-[10.5px] font-semibold text-neutral-400 sm:grid-cols-[1fr_60px_80px_64px] 2xl:px-2 2xl:py-1">
          <span>Product</span>
          <span className="text-right">Orders</span>
          <span className="text-right">Revenue</span>
          <span className="text-right">Growth</span>
        </div>

        {shown.length === 0 && (
          <div className="grid place-items-center gap-1 py-10 text-center text-xs text-neutral-400">
            <SearchX size={22} />
            No products match your search
          </div>
        )}

        {shown.map((p, i) => (
          <div
            key={p.id}
            data-row
            {...(i >= 4 ? { "data-extra": true } : {})}
            className="group relative grid cursor-default grid-cols-[1fr_52px_74px_58px] items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] transition-all duration-300 hover:translate-x-1 hover:bg-neutral-50 sm:grid-cols-[1fr_60px_80px_64px] 2xl:px-2 2xl:py-0.5 2xl:text-[11px]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-[#1b1b1b] text-base transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 2xl:h-7 2xl:w-7">
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                ) : (
                  <span>{p.emoji}</span>
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-neutral-800">{p.name}</p>
                <span className="mt-1 block h-[3px] w-full overflow-hidden rounded-full bg-neutral-100">
                  <span
                    className="block h-full w-[var(--w)] rounded-full bg-gradient-to-r from-amber-400 to-amber-500 transition-[width] duration-700 ease-out group-hover:w-full"
                    style={{ "--w": `${(p.revenue / max) * 60}%` } as React.CSSProperties}
                  />
                </span>
              </div>
            </div>
            <span className="text-right font-medium tabular-nums text-neutral-700">{int(p.orders)}</span>
            <span className="text-right font-medium tabular-nums text-neutral-700">{money(p.revenue)}</span>
            <span
              className={`flex items-center justify-end gap-0.5 font-semibold tabular-nums ${
                p.growth >= 0 ? "text-emerald-600" : "text-rose-500"
              }`}
            >
              {p.growth >= 0 ? <ArrowUpRight size={13} strokeWidth={2.6} /> : <ArrowDownRight size={13} strokeWidth={2.6} />}
              {Math.abs(p.growth)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
