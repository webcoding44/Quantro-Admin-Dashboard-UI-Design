"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import PageContainer from "./PageContainer";
import { ShellProvider } from "@/lib/shell";
import { Toast, UiContext } from "./ui";
import type { OrderStatus, Period } from "@/lib/types";
import { DemoStoreProvider } from "@/lib/demo-store";

const ALL_STATUSES: OrderStatus[] = ["Completed", "Processing", "Pending"];

export default function MainLayout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [period, setPeriod] = useState<Period>("this");
  const [statusFilter, setStatusFilter] = useState<OrderStatus[]>(ALL_STATUSES);
  const [toasts, setToasts] = useState<{ id: number; msg: string }[]>([]);
  const nextId = useRef(0);

  const notify = useCallback((msg: string) => {
    const id = ++nextId.current;
    setToasts((current) => [...current.slice(-2), { id, msg }]);
  }, []);

  return (
    <DemoStoreProvider>
    <UiContext.Provider value={{ notify, ready: true }}>
      <ShellProvider value={{ query, setQuery, period, setPeriod, statusFilter, setStatusFilter }}>
        <div className="flex h-dvh w-full overflow-hidden bg-[#111]">
          <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
          <div className="flex min-w-0 flex-1 flex-col">
            <Header
              q={query}
              setQ={setQuery}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              period={period}
              setPeriod={setPeriod}
              onMenu={() => setMenuOpen(true)}
            />
            <PageContainer>{children}</PageContainer>
          </div>
        </div>
        <div className="pointer-events-none fixed bottom-5 right-5 z-[80] flex flex-col items-end gap-2">
          {toasts.map((toast) => <Toast key={toast.id} msg={toast.msg} onDone={() => setToasts((items) => items.filter((item) => item.id !== toast.id))} />)}
        </div>
      </ShellProvider>
    </UiContext.Provider>
    </DemoStoreProvider>
  );
}
