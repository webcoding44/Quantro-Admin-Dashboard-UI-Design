"use client";

import { createContext, useContext } from "react";
import type { OrderStatus, Period } from "./types";

export type ShellState = {
  query: string;
  setQuery: (value: string) => void;
  period: Period;
  setPeriod: (value: Period) => void;
  statusFilter: OrderStatus[];
  setStatusFilter: (value: OrderStatus[]) => void;
};

const ShellContext = createContext<ShellState | null>(null);
export const ShellProvider = ShellContext.Provider;

export function useShell() {
  const value = useContext(ShellContext);
  if (!value) throw new Error("useShell must be used inside MainLayout");
  return value;
}
