"use client";

import { ArrowRight, UserRound, UsersRound } from "lucide-react";
import { useMemo, useState } from "react";
import { int, money } from "@/lib/format";
import type { Customer } from "@/lib/types";

const TONES = ["bg-amber-100 text-amber-700", "bg-sky-100 text-sky-700", "bg-violet-100 text-violet-700", "bg-rose-100 text-rose-700", "bg-emerald-100 text-emerald-700"];

export default function RecentCustomers({ customers, query }: { customers: Customer[]; query: string }) {
  const [expanded, setExpanded] = useState(false);
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return customers.filter((customer) => !term || `${customer.name} ${customer.email}`.toLowerCase().includes(term));
  }, [customers, query]);
  const shown = expanded ? filtered : filtered.slice(0, 4);

  return (
    <section className="spot rounded-[20px] border border-neutral-200/80 bg-white p-5 transition-shadow hover:shadow-[0_20px_40px_-24px_rgba(0,0,0,.25)] 2xl:p-4" aria-labelledby="recent-customers-title">
      <div className="relative z-10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-100 text-amber-600"><UsersRound size={18} strokeWidth={2.3} /></span>
          <div><h2 id="recent-customers-title" className="text-[15px] font-bold">Recent Customers</h2><p className="text-[11px] text-neutral-400">Latest customer activity</p></div>
        </div>
        <button type="button" onClick={() => setExpanded((value) => !value)} className="group inline-flex items-center gap-1 text-xs font-semibold text-neutral-700 hover:text-amber-600">
          {expanded ? "Show less" : "View all"}<ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
      <div className="relative z-10 mt-3 divide-y divide-neutral-100">
        {shown.map((customer, index) => (
          <div key={customer.id} className="flex items-center gap-3 py-2.5">
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${TONES[index % TONES.length]}`}><UserRound size={16} /></span>
            <div className="min-w-0 flex-1"><p className="truncate text-[13px] font-semibold text-neutral-800">{customer.name}</p><p className="truncate text-[11px] text-neutral-400">{customer.email}</p></div>
            <div className="text-right"><p className="text-[12px] font-semibold tabular-nums text-neutral-800">{money(customer.spent)}</p><p className="text-[10px] text-neutral-400">{int(customer.orders)} orders</p></div>
          </div>
        ))}
        {shown.length === 0 && <p className="py-8 text-center text-xs text-neutral-400">No customers match your search.</p>}
      </div>
    </section>
  );
}
