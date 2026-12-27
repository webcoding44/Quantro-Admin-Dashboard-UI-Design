"use client";

import {
  ChartNoAxesCombined,
  FileText,
  LayoutDashboard,
  Megaphone,
  Package,
  Settings,
  ShoppingCart,
  Users,
  X,
} from "lucide-react";
import NavigationItem from "./NavigationItem";
import { initials } from "@/lib/format";
import { useDemoStore } from "@/lib/demo-store";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/analytics", label: "Analytics", icon: ChartNoAxesCombined },
  { href: "/orders", label: "Orders", icon: ShoppingCart },
  { href: "/products", label: "Products", icon: Package },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/marketing", label: "Marketing", icon: Megaphone },
  { href: "/reports", label: "Reports", icon: FileText },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <defs><linearGradient id="quantro-logo" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#FFB020" /><stop offset="1" stopColor="#F28C00" /></linearGradient></defs>
      <rect x="4" y="6" width="11" height="30" rx="5" fill="url(#quantro-logo)" transform="rotate(14 9.5 21)" />
      <rect x="19" y="4" width="11" height="22" rx="5" fill="url(#quantro-logo)" transform="rotate(14 24.5 15)" opacity=".92" />
      <circle cx="31" cy="31" r="4.2" fill="#FFD25E" />
    </svg>
  );
}

export default function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { settings } = useDemoStore();
  return (
    <>
      <button
        type="button"
        aria-label="Close navigation"
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-black/60 backdrop-blur-sm transition-opacity lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside className={`quantro-sidebar fixed inset-y-0 left-0 z-40 flex h-dvh w-[76px] shrink-0 flex-col border-r border-white/[0.04] bg-[#151515] px-2 py-[clamp(8px,1.8vh,18px)] transition-transform duration-300 lg:static lg:translate-x-0 xl:w-[224px] xl:px-3 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="mb-[clamp(8px,1.5vh,16px)] flex h-10 shrink-0 items-center justify-center gap-2 xl:justify-start xl:px-1">
          <Logo size={32} />
          <span className="nav-label hidden text-[21px] font-bold tracking-tight text-white xl:inline">Quantro</span>
          <button onClick={onClose} aria-label="Close menu" className="ml-auto rounded-lg p-1.5 text-neutral-400 hover:bg-white/10 lg:hidden"><X size={18} /></button>
        </div>

        <nav aria-label="Main navigation" className="flex min-h-0 flex-col gap-[clamp(1px,.55vh,5px)]">
          {NAV.map((item) => <NavigationItem key={item.href} {...item} onNavigate={onClose} />)}
        </nav>

        <div className="mt-auto flex min-h-[48px] shrink-0 items-center justify-center gap-2 border-t border-white/[0.07] pt-[clamp(6px,1.2vh,12px)] xl:justify-start xl:px-1">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-amber-300 to-orange-500 text-[11px] font-bold text-neutral-950 ring-2 ring-white/10" aria-hidden="true">{initials(settings.name)}</div>
          <div className="nav-label hidden min-w-0 flex-1 xl:block">
            <p className="truncate text-xs font-semibold text-white">{settings.name}</p>
            <p className="text-[10px] text-neutral-500">Administrator</p>
          </div>
          <span className="sr-only">Signed in as {settings.name}, Administrator</span>
        </div>
      </aside>
    </>
  );
}
