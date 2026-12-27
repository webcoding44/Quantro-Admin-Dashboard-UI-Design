"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Check, ChevronDown, CheckCircle2 } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";

/* ------------------------------------------------------------------ */
/* Context                                                              */
/* ------------------------------------------------------------------ */

type UiCtx = { notify: (msg: string) => void; ready: boolean };
export const UiContext = createContext<UiCtx>({ notify: () => {}, ready: true });
export const useUi = () => useContext(UiContext);

/* ------------------------------------------------------------------ */
/* Hooks                                                                */
/* ------------------------------------------------------------------ */

export function useInViewOnce<T extends Element>(threshold = 0.2) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen, threshold]);
  return [ref, seen] as const;
}

/** Magnetic hover: element follows the cursor slightly and springs back. */
export function useMagnetic<T extends HTMLElement>(strength = 0.3) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.35)", overwrite: true });
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [strength]);
  return ref;
}

/* ------------------------------------------------------------------ */
/* CountUp                                                              */
/* ------------------------------------------------------------------ */

export function CountUp({
  value,
  format,
  active = true,
  duration = 1.6,
  delay = 0,
  className,
}: {
  value: number;
  format: (n: number) => string;
  active?: boolean;
  duration?: number;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(0);
  useGSAP(
    () => {
      const el = ref.current;
      if (!active || !el) return;
      const o = { v: prev.current };
      gsap.to(o, {
        v: value,
        duration,
        delay,
        ease: "power3.out",
        onUpdate: () => {
          el.textContent = format(o.v);
        },
      });
      prev.current = value;
    },
    { dependencies: [value, active] },
  );
  return (
    <span ref={ref} className={className}>
      {format(active ? value : 0)}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Popover / Select                                                     */
/* ------------------------------------------------------------------ */

export function Popover({
  trigger,
  children,
  align = "right",
  className = "",
  panelClassName = "",
}: {
  trigger: (p: { open: boolean; toggle: () => void }) => ReactNode;
  children: (close: () => void) => ReactNode;
  align?: "left" | "right";
  className?: string;
  panelClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  const close = useCallback(() => {
    if (!panel.current || closing.current) return;
    closing.current = true;
    gsap.to(panel.current, {
      opacity: 0,
      y: -6,
      scale: 0.97,
      duration: 0.16,
      ease: "power2.in",
      onComplete: () => {
        closing.current = false;
        setOpen(false);
      },
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) close();
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open, close]);

  useGSAP(
    () => {
      if (!open || !panel.current) return;
      gsap.fromTo(
        panel.current,
        { opacity: 0, y: -10, scale: 0.94, transformOrigin: align === "right" ? "top right" : "top left" },
        { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: "back.out(1.7)" },
      );
      gsap.fromTo(
        panel.current.querySelectorAll("[data-pop-item]"),
        { opacity: 0, x: -8 },
        { opacity: 1, x: 0, duration: 0.3, stagger: 0.035, delay: 0.05, ease: "power2.out" },
      );
    },
    { dependencies: [open] },
  );

  return (
    <div ref={wrap} className={`relative ${className}`}>
      {trigger({ open, toggle: () => (open ? close() : setOpen(true)) })}
      {open && (
        <div
          ref={panel}
          className={`absolute top-[calc(100%+8px)] z-50 min-w-[190px] rounded-2xl border border-neutral-200 bg-white p-1.5 text-neutral-900 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.35)] ${
            align === "right" ? "right-0" : "left-0"
          } ${panelClassName}`}
        >
          {children(close)}
        </div>
      )}
    </div>
  );
}

export function PopItem({
  children,
  onClick,
  active,
  icon,
}: {
  children: ReactNode;
  onClick?: () => void;
  active?: boolean;
  icon?: ReactNode;
}) {
  return (
    <button
      data-pop-item
      onClick={onClick}
      className={`group/pi flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition-colors hover:bg-neutral-100 ${
        active ? "text-neutral-950" : "text-neutral-600"
      }`}
    >
      {icon && <span className="text-neutral-400 transition-colors group-hover/pi:text-amber-500">{icon}</span>}
      <span className="flex-1">{children}</span>
      {active && <Check size={14} className="text-amber-500" />}
    </button>
  );
}

export function Select<T extends string>({
  value,
  options,
  onChange,
  compact = false,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  compact?: boolean;
}) {
  const current = options.find((o) => o.value === value)?.label ?? "";
  return (
    <Popover
      trigger={({ open, toggle }) => (
        <button
          onClick={toggle}
          className={`flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white font-medium text-neutral-700 transition-all hover:border-neutral-300 hover:bg-neutral-50 hover:shadow-sm active:scale-[0.97] ${
            compact ? "h-8 px-2.5 text-[11px]" : "h-9 px-3 text-xs"
          }`}
        >
          {current}
          <ChevronDown size={14} className={`text-neutral-400 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
        </button>
      )}
    >
      {(close) =>
        options.map((o) => (
          <PopItem
            key={o.value}
            active={o.value === value}
            onClick={() => {
              onChange(o.value);
              close();
            }}
          >
            {o.label}
          </PopItem>
        ))
      }
    </Popover>
  );
}

/* ------------------------------------------------------------------ */
/* Segmented control                                                    */
/* ------------------------------------------------------------------ */

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const ind = useRef<HTMLSpanElement>(null);
  const first = useRef(true);

  useGSAP(
    () => {
      const btn = wrap.current?.querySelector<HTMLElement>(`[data-val="${value}"]`);
      if (!btn || !ind.current) return;
      gsap.to(ind.current, {
        x: btn.offsetLeft,
        width: btn.offsetWidth,
        duration: first.current ? 0 : 0.5,
        ease: "back.out(1.4)",
      });
      first.current = false;
    },
    { dependencies: [value], scope: wrap },
  );

  return (
    <div ref={wrap} className="relative flex rounded-full border border-neutral-200 bg-white p-1">
      <span ref={ind} className="absolute bottom-1 left-0 top-1 rounded-full bg-[#111] shadow-md" />
      {options.map((o) => (
        <button
          key={o.value}
          data-val={o.value}
          onClick={() => onChange(o.value)}
          className={`relative z-10 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors duration-300 ${
            o.value === value ? "text-white" : "text-neutral-500 hover:text-neutral-900"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Toast                                                                */
/* ------------------------------------------------------------------ */

export function Toast({ msg, onDone }: { msg: string; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const tl = gsap.timeline({ onComplete: onDone });
    tl.fromTo(ref.current, { x: 70, opacity: 0, scale: 0.9 }, { x: 0, opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.8)" })
      .fromTo(
        ref.current!.querySelector("[data-bar]"),
        { scaleX: 1 },
        { scaleX: 0, duration: 2.6, ease: "none", transformOrigin: "left center" },
        0.2,
      )
      .to(ref.current, { x: 60, opacity: 0, duration: 0.3, ease: "power2.in" });
  });
  return (
    <div
      ref={ref}
      className="relative flex items-center gap-2.5 overflow-hidden rounded-2xl border border-white/10 bg-[#161616] py-3 pl-3.5 pr-5 text-[13px] font-medium text-white shadow-2xl"
    >
      <CheckCircle2 size={18} className="text-amber-400" />
      {msg}
      <span data-bar className="absolute bottom-0 left-0 h-[3px] w-full bg-amber-400" />
    </div>
  );
}
