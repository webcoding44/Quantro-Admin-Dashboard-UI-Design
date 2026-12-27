export type Period = "this" | "last" | "week";
export type OrderStatus = "Completed" | "Processing" | "Pending";

export const PERIODS: { value: Period; label: string; range: string; compare: string }[] = [
  { value: "this", label: "This month", range: "01 Dec 2023 - 31 Dec 2023", compare: "last month" },
  { value: "last", label: "Last month", range: "01 Nov 2023 - 30 Nov 2023", compare: "prior month" },
  { value: "week", label: "Last 7 days", range: "25 Dec 2023 - 31 Dec 2023", compare: "last week" },
];

export type Kpi = {
  period: Period;
  key: "revenue" | "orders" | "customers" | "conversion";
  value: number;
  change: number;
  spark: number[];
};

export type DailyStat = { day: string; revenue: number; orders: number };

export type CategorySale = {
  period: Period;
  name: string;
  color: string;
  amount: number;
  position: number;
};

export type Product = {
  id: number;
  name: string;
  emoji: string;
  image: string | null;
  orders: number;
  revenue: number;
  growth: number;
};

export type Order = {
  id: string;
  code: string;
  customer: string;
  amount: number;
  status: OrderStatus;
};

export type Customer = {
  id: number;
  name: string;
  email: string;
  orders: number;
  spent: number;
  joined: string;
};

export type LocationStat = {
  period: Period;
  country: string;
  customers: number;
  x: number;
  y: number;
};

export type MapData = {
  width: number;
  height: number;
  /** flat [x0,y0,x1,y1,...] of land dots */
  dots: number[];
};

export type DashboardData = {
  kpis: Kpi[];
  daily: DailyStat[];
  categories: CategorySale[];
  products: Product[];
  orders: Order[];
  customers: Customer[];
  locations: LocationStat[];
  map: MapData;
};
