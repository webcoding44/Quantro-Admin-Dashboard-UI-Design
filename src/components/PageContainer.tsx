import type { ReactNode } from "react";

export default function PageContainer({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <main className={`scroll-slim min-h-0 flex-1 overflow-y-auto rounded-t-[20px] bg-white p-4 text-neutral-950 shadow-[0_0_0_1px_rgba(255,255,255,.05)] sm:p-5 lg:rounded-tr-none lg:p-6 ${className}`}>{children}</main>;
}
