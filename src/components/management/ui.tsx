"use client";

import { useEffect, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export function PageHeading({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="flex flex-wrap items-start justify-between gap-4"><div><h1 className="text-[26px] font-extrabold tracking-tight sm:text-[30px]">{title}</h1><p className="mt-1 text-[13px] text-neutral-500">{description}</p></div>{action}</div>;
}

export function StatCard({ label, value, note, icon: Icon, tone = "amber" }: { label: string; value: string; note?: string; icon: React.ComponentType<{ size?: number; className?: string }>; tone?: "amber" | "green" | "blue" | "violet" }) {
  const tones = { amber: "bg-amber-100 text-amber-700", green: "bg-emerald-100 text-emerald-700", blue: "bg-sky-100 text-sky-700", violet: "bg-violet-100 text-violet-700" };
  return <article className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-[0_1px_1px_rgba(0,0,0,.02)] sm:p-5"><span className={`grid h-9 w-9 place-items-center rounded-xl ${tones[tone]}`}><Icon size={18} /></span><p className="mt-4 text-xs font-medium text-neutral-500">{label}</p><p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{value}</p>{note && <p className="mt-1 text-[11px] text-neutral-400">{note}</p>}</article>;
}

export function Badge({ children, tone }: { children: ReactNode; tone?: string }) {
  const colors: Record<string, string> = { Active: "bg-emerald-50 text-emerald-700", Completed: "bg-emerald-50 text-emerald-700", Paid: "bg-emerald-50 text-emerald-700", Pending: "bg-amber-50 text-amber-700", Processing: "bg-sky-50 text-sky-700", Paused: "bg-neutral-100 text-neutral-600", Scheduled: "bg-violet-50 text-violet-700", Draft: "bg-violet-50 text-violet-700", Inactive: "bg-neutral-100 text-neutral-600", Cancelled: "bg-rose-50 text-rose-700", Refunded: "bg-rose-50 text-rose-700", Archived: "bg-neutral-100 text-neutral-600" };
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${colors[tone ?? String(children)] ?? "bg-neutral-100 text-neutral-600"}`}>{children}</span>;
}

const fieldClass = "h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-[13px] text-neutral-800 outline-none transition placeholder:text-neutral-400 focus:border-amber-400 focus:ring-4 focus:ring-amber-400/10";
export function TextField(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${fieldClass} ${props.className ?? ""}`} />;
}
export function SelectField(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${fieldClass} ${props.className ?? ""}`} />;
}
export function Field({ label, children, error }: { label: string; children: ReactNode; error?: string }) {
  return <label className="block text-xs font-semibold text-neutral-600">{label}{children}<span className="mt-1 block min-h-4 text-[10px] font-normal text-rose-600">{error}</span></label>;
}

export function Table({ headers, children, minWidth = "min-w-[760px]" }: { headers: string[]; children: ReactNode; minWidth?: string }) {
  return <div role="region" aria-label={`${headers.join(", ")} table`} tabIndex={0} className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"><table className={`w-full ${minWidth} border-collapse text-left text-[12px]`}><thead className="bg-neutral-50 text-[10px] uppercase tracking-wide text-neutral-500"><tr>{headers.map((header) => <th key={header} scope="col" className="px-4 py-3 font-semibold">{header}</th>)}</tr></thead><tbody>{children}</tbody></table></div>;
}

export function TableRow({ children }: { children: ReactNode }) { return <tr className="border-t border-neutral-100 transition-colors hover:bg-neutral-50/70">{children}</tr>; }
export function Cell({ children, className = "" }: { children: ReactNode; className?: string }) { return <td className={`px-4 py-3 align-middle text-neutral-600 ${className}`}>{children}</td>; }

export function Pagination({ page, pages, onPage, count }: { page: number; pages: number; onPage: (page: number) => void; count: number }) {
  return <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-neutral-500"><span>{count ? `Page ${page} of ${pages} · ${count} results` : "No results"}</span><div className="flex items-center gap-1"><button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page" className="grid h-8 w-8 place-items-center rounded-lg border border-neutral-200 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40"><ChevronLeft size={15} /></button><button type="button" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page" className="grid h-8 w-8 place-items-center rounded-lg border border-neutral-200 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40"><ChevronRight size={15} /></button></div></div>;
}

export function Modal({ title, description, onClose, children, width = "max-w-2xl" }: { title: string; description?: string; onClose: () => void; children: ReactNode; width?: string }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return <div className="fixed inset-0 z-[90] grid place-items-center overflow-y-auto bg-black/55 p-3 backdrop-blur-sm sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section role="dialog" aria-modal="true" aria-label={title} className={`my-auto w-full ${width} rounded-[22px] border border-neutral-200 bg-white p-5 shadow-2xl sm:p-6`}><div className="mb-5 flex items-start justify-between gap-4"><div><h2 className="text-lg font-bold tracking-tight">{title}</h2>{description && <p className="mt-1 text-xs text-neutral-500">{description}</p>}</div><button type="button" onClick={onClose} aria-label="Close dialog" className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-800"><X size={17} /></button></div>{children}</section></div>;
}

export function ConfirmDialog({ title, description, onClose, onConfirm, confirmLabel = "Delete" }: { title: string; description: string; onClose: () => void; onConfirm: () => void; confirmLabel?: string }) {
  return <Modal title={title} description={description} onClose={onClose} width="max-w-md"><div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="h-10 rounded-xl border border-neutral-200 px-4 text-xs font-semibold text-neutral-600 hover:bg-neutral-50">Keep it</button><button type="button" onClick={onConfirm} className="h-10 rounded-xl bg-rose-600 px-4 text-xs font-semibold text-white hover:bg-rose-700">{confirmLabel}</button></div></Modal>;
}

export function Toolbar({ children }: { children: ReactNode }) { return <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-neutral-200 bg-white p-3">{children}</div>; }
export function EmptyState({ title, body }: { title: string; body: string }) { return <div className="grid min-h-40 place-items-center rounded-2xl border border-dashed border-neutral-300 bg-neutral-50/60 p-6 text-center"><div><p className="text-sm font-semibold text-neutral-700">{title}</p><p className="mt-1 text-xs text-neutral-500">{body}</p></div></div>; }
