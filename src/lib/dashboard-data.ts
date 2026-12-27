import type { AdminOrder, AdminProduct, AdminCustomer, DemoState } from "./admin-data";
import { RANGE_BOUNDS } from "./format";
import type { DashboardData, Period } from "./types";
import type { MapData } from "./types";

type Sources = Pick<DemoState, "orders" | "products" | "customers">;
const PERIODS: Period[] = ["this", "last", "week"];
const EMPTY_MAP: MapData = { width: 800, height: 400, dots: [] };
const SESSION_COUNTS: Record<Period, number> = { this: 71333, last: 65280, week: 17765 };
const PRIOR_VALUES: Record<Period, Record<string, number>> = {
  this: { revenue: 74960, orders: 2369, customers: 1071, conversion: 3.628 },
  last: { revenue: 68670, orders: 2252, customers: 962, conversion: 3.6 },
  week: { revenue: 18574, orders: 580, customers: 270, conversion: 3.5 },
};

const CATEGORY_META = [
  { name: "Electronics", color: "#F59E0B", products: new Set(["electronics"]) },
  { name: "Fashion", color: "#FFCB47", products: new Set(["apparel", "fashion"]) },
  { name: "Home & Living", color: "#111111", products: new Set(["home", "home & living"]) },
  { name: "Other", color: "#A3A3A3", products: new Set(["accessories", "other"]) },
];

function customerCount(customers: AdminCustomer[], from: string, to: string) {
  return customers.filter((customer) => customer.registered >= from && customer.registered <= to).length;
}

function periodOrders(orders: AdminOrder[], period: Period) {
  const [from, to] = RANGE_BOUNDS[period];
  return orders.filter((order) => order.date >= from && order.date <= to);
}

function spark(values: number[], seed: number) {
  if (!values.length) return Array.from({ length: 14 }, (_, i) => 30 + i + seed);
  return Array.from({ length: 14 }, (_, i) => values[Math.round(i * (values.length - 1) / 13)] ?? 0);
}

function growth(value: number, prior: number) { return prior ? Number(((value - prior) / prior * 100).toFixed(1)) : 0; }

function categoryLabel(product: AdminProduct | undefined) {
  const raw = product?.category.toLowerCase() ?? "other";
  return CATEGORY_META.find((item) => item.products.has(raw))?.name ?? "Other";
}

function categoriesFor(orders: AdminOrder[], products: AdminProduct[], period: Period) {
  const sales = new Map<string, number>();
  const productMap = new Map(products.map((product) => [product.id, product]));
  for (const order of periodOrders(orders, period)) {
    const category = categoryLabel(productMap.get(order.productId ?? -1));
    sales.set(category, (sales.get(category) ?? 0) + order.amount);
  }
  return CATEGORY_META.map((category, position) => ({ period, name: category.name, color: category.color, amount: sales.get(category.name) ?? 0, position }));
}

function locationRows(customers: AdminCustomer[], period: Period) {
  const locations = [
    ["United States", -98, 39, 0.31], ["Canada", -106, 56, 0.08], ["Brazil", -51.9, -14.2, 0.07],
    ["United Kingdom", -2, 54, 0.13], ["Germany", 10.4, 51.1, 0.11], ["South Africa", 24, -29, 0.03],
    ["United Arab Emirates", 54, 24, 0.035], ["Iran", 53.7, 32.4, 0.025], ["India", 78.9, 21, 0.1],
    ["Japan", 138, 36, 0.055], ["Australia", 134, -25.7, 0.06],
  ] as const;
  const [from, to] = RANGE_BOUNDS[period];
  const matching = customers.filter((customer) => customer.registered >= from && customer.registered <= to).length || customers.length;
  return locations.map(([country, lng, lat, share]) => ({
    period,
    country,
    customers: Math.round(matching * share),
    x: ((lng + 180) / 360) * 800,
    y: ((90 - lat) / 180) * 400,
  }));
}

export function buildDashboardData(sources: Sources, map: MapData = EMPTY_MAP): DashboardData {
  const { orders, products, customers } = sources;
  const dailyTotals = new Map<string, { revenue: number; orders: number }>();
  for (const order of orders) {
    const current = dailyTotals.get(order.date) ?? { revenue: 0, orders: 0 };
    dailyTotals.set(order.date, { revenue: current.revenue + order.amount, orders: current.orders + 1 });
  }
  const daily = [...dailyTotals.entries()].sort(([left], [right]) => left.localeCompare(right)).map(([day, totals]) => ({ day, revenue: totals.revenue, orders: totals.orders }));
  const periodSummaries = Object.fromEntries(PERIODS.map((period) => {
    const rows = periodOrders(orders, period);
    const [from, to] = RANGE_BOUNDS[period];
    const revenue = rows.reduce((sum, order) => sum + order.amount, 0);
    const conversion = Number((rows.length / SESSION_COUNTS[period] * 100).toFixed(3));
    return [period, { revenue, orders: rows.length, customers: customerCount(customers, from, to), conversion }];
  })) as Record<Period, { revenue: number; orders: number; customers: number; conversion: number }>;

  const kpis: DashboardData["kpis"] = PERIODS.flatMap((period) => {
    const current = periodSummaries[period];
    const previous = period === "this" ? periodSummaries.last : PRIOR_VALUES[period];
    return (["revenue", "orders", "customers", "conversion"] as const).map((key) => ({
      period,
      key,
      value: key === "conversion" ? Number(current.conversion.toFixed(1)) : current[key],
      change: growth(current[key], previous[key]),
      spark: spark(daily.filter((row) => row.day >= RANGE_BOUNDS[period][0] && row.day <= RANGE_BOUNDS[period][1]).map((row) => key === "revenue" ? row.revenue : key === "orders" ? row.orders : current[key]), PERIODS.indexOf(period)),
    }));
  });

  const currentRows = periodOrders(orders, "this");
  const priorRows = periodOrders(orders, "last");
  const productStats = new Map<number, { orders: number; revenue: number; prior: number }>();
  for (const order of [...currentRows, ...priorRows]) {
    if (order.productId === null) continue;
    const current = productStats.get(order.productId) ?? { orders: 0, revenue: 0, prior: 0 };
    if (order.date >= RANGE_BOUNDS.this[0]) productStats.set(order.productId, { ...current, orders: current.orders + 1, revenue: current.revenue + order.amount });
    else productStats.set(order.productId, { ...current, prior: current.prior + order.amount });
  }
  const dashboardProducts: DashboardData["products"] = products.map((product) => {
    const stats = productStats.get(product.id) ?? { orders: 0, revenue: 0, prior: 0 };
    return { id: product.id, name: product.name, emoji: product.emoji, image: null, orders: stats.orders, revenue: stats.revenue, growth: growth(stats.revenue, stats.prior) };
  }).sort((a, b) => b.revenue - a.revenue);

  const dashboardOrders = currentRows.filter((order) => order.status !== "Cancelled").slice().sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 12).map((order) => ({ id: order.id, code: order.id, customer: order.customer, amount: order.amount, status: order.status as "Pending" | "Processing" | "Completed" }));
  const categories = PERIODS.flatMap((period) => categoriesFor(orders, products, period));
  const locations = PERIODS.flatMap((period) => locationRows(customers, period));
  return {
    kpis,
    daily,
    categories,
    products: dashboardProducts,
    orders: dashboardOrders,
    customers: customers.map((customer) => ({ id: customer.id, name: customer.name, email: customer.email, orders: customer.totalOrders, spent: customer.totalSpent, joined: customer.registered })),
    locations,
    map,
  };
}
