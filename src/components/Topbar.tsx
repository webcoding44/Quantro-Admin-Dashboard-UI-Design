"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bell,
  CalendarDays,
  CheckCheck,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Settings,
  SlidersHorizontal,
  User,
  X,
} from "lucide-react";
import { PERIODS, type OrderStatus, type Period } from "@/lib/types";
import { gsap } from "@/lib/gsap";
import { Popover, PopItem, useUi } from "./ui";
import { useRouter } from "next/navigation";
import { initials } from "@/lib/format";
import { useDemoStore } from "@/lib/demo-store";

const STATUSES: OrderStatus[] = ["Completed", "Processing", "Pending"];

const NOTIFS = [
  { t: "New order #12345 from John Doe", s: "2 min ago", c: "bg-emerald-400" },
  { t: "Revenue hit $14,220 on Dec 20 — a new monthly high", s: "1 hour ago", c: "bg-amber-400" },
  { t: "Low stock alert: Running Shoes (12 left)", s: "3 hours ago", c: "bg-rose-400" },
  { t: "Your weekly report is ready to download", s: "Yesterday", c: "bg-sky-400" },
];

export default function Topbar({
  q,
  setQ,
  statusFilter,
  setStatusFilter,
  period,
  setPeriod,
  onMenu,
}: {
  q: string;
  setQ: (v: string) => void;
  statusFilter: OrderStatus[];
  setStatusFilter: (v: OrderStatus[]) => void;
  period: Period;
  setPeriod: (p: Period) => void;
  onMenu: () => void;
}) {
  const { notify } = useUi();
  const router = useRouter();
  const { settings } = useDemoStore();
  const input = useRef<HTMLInputElement>(null);
  const bell = useRef<HTMLSpanElement>(null);
  const [unread, setUnread] = useState(true);
  const [focus, setFocus] = useState(false);
  const range = PERIODS.find((p) => p.value === period)!.range;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const ringBell = () => {
    gsap.fromTo(
      bell.current,
      { rotate: 0, transformOrigin: "50% 0%" },
      { keyframes: [{ rotate: 18 }, { rotate: -14 }, { rotate: 9 }, { rotate: -5 }, { rotate: 0 }], duration: 0.7, ease: "power1.inOut" },
    );
  };

  const btn =
    "grid h-11 w-11 place-items-center rounded-xl border border-white/[0.07] bg-[#1d1d1d] text-neutral-300 transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-400/40 hover:bg-[#242424] hover:text-white";

  return (
    <header className="flex h-16 flex-none items-center gap-3 px-3 py-2 lg:px-5 lg:pl-3">
      <button onClick={onMenu} className={`${btn} lg:hidden`} aria-label="Open menu">
        <Menu size={18} />
      </button>

      <div
        className={`group relative flex h-11 max-w-[520px] flex-1 items-center gap-2.5 rounded-xl border bg-[#1d1d1d] pl-3.5 pr-1.5 transition-all duration-300 ${
          focus ? "border-amber-400/60 shadow-[0_0_0_4px_rgba(245,158,11,0.12)]" : "border-white/[0.07] hover:border-white/20"
        }`}
      >
        <Search size={16} className={`transition-colors ${focus ? "text-amber-400" : "text-neutral-500"}`} />
        <input
          ref={input}
          aria-label="Search dashboard records"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          placeholder="Search for products, orders, customers..."
          className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-white outline-none"
        />
        {q ? (
          <button onClick={() => setQ("")} className="rounded-md p-1 text-neutral-400 hover:bg-white/10 hover:text-white" aria-label="Clear">
            <X size={14} />
          </button>
        ) : (
          <kbd className="mr-1 hidden rounded-md border border-white/10 px-1.5 py-0.5 text-[10px] font-medium text-neutral-500 sm:block">
            ⌘K
          </kbd>
        )}

        <Popover
          align="right"
          panelClassName="w-[220px]"
          trigger={({ toggle, open }) => (
            <button
              onClick={toggle}
              aria-label="Filters"
              className={`relative grid h-8 w-8 place-items-center rounded-lg text-neutral-400 transition-colors hover:bg-white/10 hover:text-white ${open ? "bg-white/10 text-white" : ""}`}
            >
              <SlidersHorizontal size={16} />
              {statusFilter.length < 3 && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-amber-400" />}
            </button>
          )}
        >
          {() => (
            <div className="p-1">
              <p data-pop-item className="px-2 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Order status
              </p>
              {STATUSES.map((s) => {
                const on = statusFilter.includes(s);
                return (
                  <PopItem
                    key={s}
                    active={on}
                    onClick={() => setStatusFilter(on ? statusFilter.filter((x) => x !== s) : [...statusFilter, s])}
                  >
                    {s}
                  </PopItem>
                );
              })}
              <button
                data-pop-item
                onClick={() => setStatusFilter(STATUSES)}
                className="mt-1 w-full rounded-xl px-3 py-2 text-left text-xs font-semibold text-amber-600 hover:bg-amber-50"
              >
                Reset filters
              </button>
            </div>
          )}
        </Popover>
      </div>

      <div className="flex-1 lg:hidden" />

      <div className="hidden md:block">
        <Popover
          panelClassName="w-[250px]"
          trigger={({ toggle, open }) => (
            <button
              onClick={toggle}
              className="flex h-11 items-center gap-2.5 rounded-xl border border-white/[0.07] bg-[#1d1d1d] px-3.5 text-[13px] font-medium text-neutral-200 transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-400/40 hover:bg-[#242424]"
            >
              <CalendarDays size={16} className="text-neutral-400" />
              <span className="hidden xl:inline">{range}</span>
              <span className="xl:hidden">{PERIODS.find((p) => p.value === period)!.label}</span>
              <ChevronDown size={14} className={`text-neutral-500 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
            </button>
          )}
        >
          {(close) =>
            PERIODS.map((p) => (
              <PopItem
                key={p.value}
                active={p.value === period}
                onClick={() => {
                  setPeriod(p.value);
                  notify(`Date range set to ${p.label.toLowerCase()}`);
                  close();
                }}
              >
                <span className="block">{p.label}</span>
                <span className="block text-[11px] font-normal text-neutral-400">{p.range}</span>
              </PopItem>
            ))
          }
        </Popover>
      </div>

      <div>
        <Popover
          panelClassName="w-[310px]"
          trigger={({ toggle }) => (
            <button
              onClick={() => {
                toggle();
                ringBell();
              }}
              className={btn}
              aria-label="Notifications"
            >
              <span ref={bell} className="relative">
                <Bell size={18} />
                {unread && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                    <span className="ping-soft absolute inline-flex h-full w-full rounded-full bg-amber-400" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full border-2 border-[#1d1d1d] bg-amber-400" />
                  </span>
                )}
              </span>
            </button>
          )}
        >
          {() => (
            <div>
              <div data-pop-item className="flex items-center justify-between px-3 pb-1 pt-2">
                <p className="text-sm font-semibold">Notifications</p>
                <button
                  onClick={() => setUnread(false)}
                  className="flex items-center gap-1 text-[11px] font-semibold text-amber-600 hover:text-amber-700"
                >
                  <CheckCheck size={13} /> Mark all read
                </button>
              </div>
              {NOTIFS.map((n) => (
                <div
                  key={n.t}
                  data-pop-item
                  className="flex cursor-default gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-neutral-50"
                >
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${unread ? n.c : "bg-neutral-300"}`} />
                  <div>
                    <p className="text-[13px] font-medium leading-snug text-neutral-800">{n.t}</p>
                    <p className="mt-0.5 text-[11px] text-neutral-400">{n.s}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Popover>
      </div>

      <div>
        <Popover
          panelClassName="w-[200px]"
          trigger={({ toggle, open }) => (
            <button
              onClick={toggle}
              aria-label="Open profile menu"
              className="group flex h-11 items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 transition-colors hover:bg-white/[0.05]"
            >
              <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-amber-300 to-orange-500 text-[11px] font-bold text-neutral-950 ring-2 ring-white/10 transition-all duration-300 group-hover:ring-amber-400/70">{initials(settings.name)}</span>
              <span className="hidden text-left sm:block">
                <span className="block text-[13px] font-semibold leading-tight text-white">{settings.name}</span>
                <span className="block text-[11px] leading-tight text-neutral-500">Admin</span>
              </span>
              <ChevronDown size={14} className={`hidden text-neutral-500 transition-transform duration-300 sm:block ${open ? "rotate-180" : ""}`} />
            </button>
          )}
        >
          {(close) => (
            <>
              <PopItem icon={<User size={15} />} onClick={() => { router.push("/settings"); close(); }}>
                My profile
              </PopItem>
              <PopItem icon={<Settings size={15} />} onClick={() => { router.push("/settings"); close(); }}>
                Settings
              </PopItem>
              <PopItem icon={<LogOut size={15} />} onClick={() => { notify("You are signed in as the demo admin"); close(); }}>
                Sign out
              </PopItem>
            </>
          )}
        </Popover>
      </div>
    </header>
  );
}
