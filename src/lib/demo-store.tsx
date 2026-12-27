"use client";

import { createContext, startTransition, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DEMO_STORAGE_KEY, INITIAL_DEMO_STATE, type AdminCustomer, type AdminOrder, type AdminProduct, type Campaign, type DemoSettings, type DemoState, type GeneratedReport } from "./admin-data";

type DemoStore = DemoState & {
  hydrated: boolean;
  saveOrder: (order: AdminOrder) => void;
  removeOrder: (id: string) => void;
  saveProduct: (product: AdminProduct) => void;
  removeProduct: (id: number) => void;
  saveCustomer: (customer: AdminCustomer) => void;
  removeCustomer: (id: number) => void;
  saveCampaign: (campaign: Campaign) => void;
  saveReport: (report: GeneratedReport) => void;
  updateSettings: (settings: Partial<DemoSettings>) => void;
};

const StoreContext = createContext<DemoStore | null>(null);

function validSnapshot(value: unknown): value is Partial<DemoState> {
  if (typeof value !== "object" || value === null) return false;
  const snapshot = value as Record<string, unknown>;
  return ["orders", "products", "customers", "campaigns", "reports"].every((key) => Array.isArray(snapshot[key])) && typeof snapshot.settings === "object" && snapshot.settings !== null;
}

function syncCustomerTotals(customers: AdminCustomer[], orders: AdminOrder[]) {
  const totals = new Map<number, { orders: number; spent: number }>();
  for (const order of orders) {
    if (order.customerId === null) continue;
    const item = totals.get(order.customerId) ?? { orders: 0, spent: 0 };
    totals.set(order.customerId, { orders: item.orders + 1, spent: item.spent + order.amount });
  }
  return customers.map((customer) => ({ ...customer, totalOrders: totals.get(customer.id)?.orders ?? 0, totalSpent: totals.get(customer.id)?.spent ?? 0 }));
}

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(INITIAL_DEMO_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DEMO_STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (validSnapshot(parsed)) startTransition(() => setState({ ...INITIAL_DEMO_STATE, ...parsed } as DemoState));
      }
    } catch {
      // Corrupt or blocked local storage falls back to the in-memory fictional seed data.
    }
    startTransition(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try { window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state)); } catch { /* The demo still works in memory when storage is unavailable. */ }
  }, [state, hydrated]);

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== DEMO_STORAGE_KEY || !event.newValue) return;
      try {
        const parsed: unknown = JSON.parse(event.newValue);
        if (validSnapshot(parsed)) setState({ ...INITIAL_DEMO_STATE, ...parsed } as DemoState);
      } catch { /* Ignore an invalid cross-tab demo snapshot. */ }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const saveOrder = useCallback((order: AdminOrder) => setState((current) => {
    const orders = current.orders.some((item) => item.id === order.id) ? current.orders.map((item) => item.id === order.id ? order : item) : [order, ...current.orders];
    return { ...current, orders, customers: syncCustomerTotals(current.customers, orders) };
  }), []);
  const removeOrder = useCallback((id: string) => setState((current) => {
    const orders = current.orders.filter((item) => item.id !== id);
    return { ...current, orders, customers: syncCustomerTotals(current.customers, orders) };
  }), []);
  const saveProduct = useCallback((product: AdminProduct) => setState((current) => {
    const products = current.products.some((item) => item.id === product.id) ? current.products.map((item) => item.id === product.id ? product : item) : [product, ...current.products];
    const orders = current.orders.map((order) => order.productId === product.id ? { ...order, product: product.name } : order);
    return { ...current, products, orders };
  }), []);
  const removeProduct = useCallback((id: number) => setState((current) => ({ ...current, products: current.products.filter((item) => item.id !== id), orders: current.orders.map((order) => order.productId === id ? { ...order, productId: null } : order) })), []);
  const saveCustomer = useCallback((customer: AdminCustomer) => setState((current) => {
    const customers = current.customers.some((item) => item.id === customer.id) ? current.customers.map((item) => item.id === customer.id ? customer : item) : [customer, ...current.customers];
    const orders = current.orders.map((order) => order.customerId === customer.id ? { ...order, customer: customer.name, email: customer.email } : order);
    return { ...current, customers: syncCustomerTotals(customers, orders), orders };
  }), []);
  const removeCustomer = useCallback((id: number) => setState((current) => ({ ...current, customers: current.customers.filter((item) => item.id !== id), orders: current.orders.map((order) => order.customerId === id ? { ...order, customerId: null } : order) })), []);
  const saveCampaign = useCallback((campaign: Campaign) => setState((current) => ({ ...current, campaigns: current.campaigns.some((item) => item.id === campaign.id) ? current.campaigns.map((item) => item.id === campaign.id ? campaign : item) : [campaign, ...current.campaigns] })), []);
  const saveReport = useCallback((report: GeneratedReport) => setState((current) => ({ ...current, reports: [report, ...current.reports] })), []);
  const updateSettings = useCallback((settings: Partial<DemoSettings>) => setState((current) => ({ ...current, settings: { ...current.settings, ...settings } })), []);

  const value = useMemo(() => ({ ...state, hydrated, saveOrder, removeOrder, saveProduct, removeProduct, saveCustomer, removeCustomer, saveCampaign, saveReport, updateSettings }), [state, hydrated, saveOrder, removeOrder, saveProduct, removeProduct, saveCustomer, removeCustomer, saveCampaign, saveReport, updateSettings]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useDemoStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useDemoStore must be used inside DemoStoreProvider");
  return store;
}
