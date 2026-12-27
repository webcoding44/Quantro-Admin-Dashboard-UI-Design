"use client";

import { useRef, useState } from "react";
import { ArrowRight, Receipt, SearchX } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { initials, money } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";
import { useUi } from "./ui";

const TONES = [
  "bg-pink-100 text-pink-700",
  "bg-slate-200 text-slate-700",
  "bg-rose-100 text-rose-700",
  "bg-orange-100 text-orange-700",
  "bg-amber-100 text-amber-700",
  "bg-sky-100 text-sky-700",
  "bg-violet-100 text-violet-700",
  "bg-emerald-100 text-emerald-700",
];

const STATUS_STYLE: Record<OrderStatus, string> = {
  Completed: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
  Processing: "bg-sky-50 text-sky-700 hover:bg-sky-100",
  Pending: "bg-amber-50 text-amber-700 hover:bg-amber-100",
};
const DOT: Record<OrderStatus, string> = {
  Completed: "bg-emerald-500",
  Processing: "bg-sky-500",
  Pending: "bg-amber-500",
};
const NEXT: Record<OrderStatus, OrderStatus> = {
  Pending: "Processing",
  Processing: "Completed",
  Completed: "Pending",
};

export default function RecentOrders({
  orders,
  query,
  onStatus,
}: {
  orders: Order[];
  query: string;
  onStatus: (id: string, s: OrderStatus) => void;
}) {
  const { notify } = useUi();
  const [expanded, setExpanded] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const shown = expanded ? orders : orders.slice(0, 4);

  useGSAP(
    () => {
      const extra = gsap.utils.toArray<HTMLElement>("[data-extra]", body.current);
      if (expanded && extra.length) {
        gsap.fromTo(extra, { opacity: 0, y: -14, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.07, ease: "back.out(1.6)" });
      }
    },
    { dependencies: [expanded], scope: body },
  );

  useGSAP(
    () => {
      const rows = gsap.utils.toArray<HTMLElement>("[data-row]", body.current);
      if (query && rows.length) gsap.fromTo(rows, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.35, stagger: 0.04, ease: "power2.out" });
    },
    { dependencies: [query], scope: body },
  );

  const cycle = (o: Order, el: HTMLElement) => {
    const next = NEXT[o.status];
    onStatus(o.id, next);
    gsap.fromTo(el, { scale: 0.7 }, { scale: 1, duration: 0.6, ease: "elastic.out(1.2, 0.4)" });
    notify(`Order ${o.code} marked as ${next}`);
  };

  return (
    <div
      id="sec-orders"
      data-intro="card"
      className="spot min-h-0 rounded-[20px] border border-neutral-200/80 bg-white p-5 transition-shadow duration-300 hover:shadow-[0_20px_40px_-24px_rgba(0,0,0,0.25)] 2xl:p-3"
    >
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-100 text-amber-600">
            <Receipt size={18} strokeWidth={2.4} />
          </span>
          <h3 className="text-[15px] font-bold">Recent Orders</h3>
        </div>
        <button
          onClick={() => setExpanded((v) => !v)}
          className="group flex items-center gap-1 text-xs font-semibold text-neutral-800 transition-colors hover:text-amber-600"
        >
          {expanded ? "Show less" : "View All"}
          <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
        </button>
      </div>

      <div ref={body} className="relative z-10 mt-3 space-y-0.5 2xl:mt-2">
        {shown.length === 0 && (
          <div className="grid place-items-center gap-1 py-10 text-center text-xs text-neutral-400">
            <SearchX size={22} />
            No orders match your filters
          </div>
        )}
        {shown.map((o, i) => (
          <div
            key={o.id}
            data-row
            {...(i >= 4 ? { "data-extra": true } : {})}
            className="group flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition-all duration-300 hover:translate-x-1 hover:bg-neutral-50 2xl:gap-2 2xl:px-2 2xl:py-1"
          >
            <span
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[11px] font-bold transition-transform duration-300 group-hover:scale-110 2xl:h-7 2xl:w-7 ${TONES[Number(o.id.slice(-1)) % TONES.length]}`}
            >
              {initials(o.customer)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-neutral-800">{o.customer}</p>
              <p className="text-[11px] text-neutral-400">{o.code}</p>
            </div>
            <span className="text-[13px] font-semibold tabular-nums text-neutral-800">{money(o.amount, 2)}</span>
            <button
              onClick={(e) => cycle(o, e.currentTarget)}
              title="Click to change status"
              className={`flex w-[92px] items-center justify-center gap-1.5 rounded-full py-1 text-[11px] font-semibold transition-colors ${STATUS_STYLE[o.status]}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${DOT[o.status]}`} />
              {o.status}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
