"use client";

import { useRef } from "react";
import {
  ArrowRight,
  ChartLine,
  Crown,
  FileText,
  LayoutDashboard,
  Megaphone,
  Package,
  Settings,
  ShoppingCart,
  Users,
  X,
} from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useMagnetic } from "./ui";

export type NavKey =
  | "dashboard"
  | "analytics"
  | "orders"
  | "products"
  | "customers"
  | "marketing"
  | "reports"
  | "settings";

const NAV: { key: NavKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "analytics", label: "Analytics", icon: ChartLine },
  { key: "orders", label: "Orders", icon: ShoppingCart },
  { key: "products", label: "Products", icon: Package },
  { key: "customers", label: "Customers", icon: Users },
  { key: "marketing", label: "Marketing", icon: Megaphone },
  { key: "reports", label: "Reports", icon: FileText },
  { key: "settings", label: "Settings", icon: Settings },
];

export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden>
      <defs>
        <linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#FFB020" />
          <stop offset="1" stopColor="#F28C00" />
        </linearGradient>
      </defs>
      <rect x="4" y="6" width="11" height="30" rx="5" fill="url(#lg1)" transform="rotate(14 9.5 21)" />
      <rect x="19" y="4" width="11" height="22" rx="5" fill="url(#lg1)" transform="rotate(14 24.5 15)" opacity=".92" />
      <circle cx="31" cy="31" r="4.2" fill="#FFD25E" />
    </svg>
  );
}

export default function Sidebar({
  active,
  onNavigate,
  open,
  onClose,
  onUpgrade,
}: {
  active: NavKey;
  onNavigate: (k: NavKey) => void;
  open: boolean;
  onClose: () => void;
  onUpgrade: () => void;
}) {
  const nav = useRef<HTMLDivElement>(null);
  const ind = useRef<HTMLSpanElement>(null);
  const first = useRef(true);
  const upgradeBtn = useMagnetic<HTMLButtonElement>(0.25);

  useGSAP(
    () => {
      const el = nav.current?.querySelector<HTMLElement>(`[data-key="${active}"]`);
      if (!el || !ind.current) return;
      gsap.to(ind.current, {
        y: el.offsetTop,
        height: el.offsetHeight,
        duration: first.current ? 0 : 0.55,
        ease: "back.out(1.5)",
      });
      first.current = false;
    },
    { dependencies: [active], scope: nav },
  );

  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[250px] shrink-0 flex-col bg-[#151515] p-4 transition-transform duration-500 ease-[cubic-bezier(.2,.9,.2,1)] lg:static lg:w-[236px] lg:translate-x-0 lg:bg-transparent lg:p-5 lg:pr-3 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div data-intro="side" className="mb-7 flex items-center justify-between pl-1 pt-1">
          <div className="group flex items-center gap-2.5">
            <span className="transition-transform duration-500 group-hover:rotate-[-12deg] group-hover:scale-110">
              <Logo />
            </span>
            <span className="text-[22px] font-bold tracking-tight text-white">Quantro</span>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-neutral-400 hover:bg-white/10 lg:hidden" aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <div ref={nav} className="relative flex flex-col gap-1.5">
          <span
            ref={ind}
            className="pointer-events-none absolute left-0 right-0 top-0 rounded-xl border border-white/[0.06] bg-white/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
          />
          {NAV.map(({ key, label, icon: Icon }) => {
            const on = key === active;
            return (
              <button
                key={key}
                data-key={key}
                data-intro="side"
                onClick={() => {
                  onNavigate(key);
                  onClose();
                }}
                className={`group relative flex h-11 items-center gap-3 rounded-xl px-2.5 text-left text-[14px] font-medium transition-colors duration-300 ${
                  on ? "text-white" : "text-neutral-400 hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <span
                  className={`grid h-7 w-7 place-items-center rounded-lg transition-all duration-300 ${
                    on
                      ? "bg-amber-500 text-black shadow-[0_0_18px_rgba(245,158,11,0.55)]"
                      : "text-neutral-400 group-hover:-translate-y-px group-hover:scale-110 group-hover:text-amber-400"
                  }`}
                >
                  <Icon size={16} strokeWidth={on ? 2.4 : 2} />
                </span>
                <span className="transition-transform duration-300 group-hover:translate-x-0.5">{label}</span>
                {!on && (
                  <ArrowRight
                    size={14}
                    className="ml-auto -translate-x-2 text-amber-400 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex-1" />

        <div
          data-intro="side"
          className="spot spot-dark relative mt-6 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#202020] to-[#171717] p-4"
        >
          <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-amber-500/20 blur-2xl" />
          <Crown size={26} className="floaty relative text-amber-400" strokeWidth={2} fill="rgba(251,191,36,.25)" />
          <p className="relative mt-3 text-[15px] font-semibold text-white">Upgrade to Pro</p>
          <p className="relative mt-1 text-xs leading-relaxed text-neutral-400">
            Get advanced analytics and unlock all features.
          </p>
          <button
            ref={upgradeBtn}
            onClick={onUpgrade}
            className="sheen relative mt-4 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 text-[13px] font-bold text-black shadow-[0_8px_24px_-6px_rgba(251,191,36,0.6)] transition-shadow hover:shadow-[0_12px_30px_-4px_rgba(251,191,36,0.85)]"
          >
            Upgrade Now <ArrowRight size={14} />
          </button>
        </div>
      </aside>
    </>
  );
}
