"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType, SVGProps } from "react";

type IconType = ComponentType<SVGProps<SVGSVGElement> & { size?: number; strokeWidth?: number }>;

export default function NavigationItem({ href, label, icon: Icon, onNavigate }: {
  href: string;
  label: string;
  icon: IconType;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const active = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      aria-label={label}
      title={label}
      className={`quantro-nav-item group flex h-[clamp(32px,5.2vh,42px)] min-h-8 items-center gap-3 rounded-xl px-2.5 text-left text-[13px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
        active ? "bg-white/[0.09] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.04)]" : "text-neutral-400 hover:bg-white/[0.055] hover:text-white"
      }`}
    >
      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg transition-colors ${active ? "bg-amber-500 text-black" : "text-neutral-400 group-hover:text-amber-400"}`}>
        <Icon size={16} strokeWidth={active ? 2.4 : 2} />
      </span>
      <span className="nav-label min-w-0 flex-1 truncate">{label}</span>
      <span className="sr-only">{active ? "Current page" : "Navigate to " + label}</span>
    </Link>
  );
}
