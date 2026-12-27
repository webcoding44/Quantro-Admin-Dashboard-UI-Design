import type { AdminCustomer, AdminOrder, AdminProduct, GeneratedReport } from "./admin-data";
import type { DashboardData } from "./types";
import { int, money } from "./format";

export type ReportType = GeneratedReport["type"];

export function generateReportData(type: ReportType, from: string, to: string, dashboard: DashboardData, records: { orders: AdminOrder[]; products: AdminProduct[]; customers: AdminCustomer[] }) {
  const selectedOrders = records.orders.filter((item) => item.date >= from && item.date <= to);
  const daily = new Map<string, { revenue: number; orders: number }>();
  for (const order of selectedOrders) {
    const current = daily.get(order.date) ?? { revenue: 0, orders: 0 };
    daily.set(order.date, { revenue: current.revenue + order.amount, orders: current.orders + 1 });
  }
  if (type === "Revenue") return { header: ["Date", "Revenue", "Orders"], rows: [...daily.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([day, item]) => [day, item.revenue, item.orders]) };
  if (type === "Orders") return { header: ["Order ID", "Customer", "Product", "Date", "Amount", "Payment", "Status"], rows: records.orders.filter((item) => item.date >= from && item.date <= to).map((item) => [item.id, item.customer, item.product, item.date, item.amount, item.payment, item.status]) };
  if (type === "Products") return { header: ["Product", "SKU", "Category", "Price", "Stock", "Status"], rows: records.products.map((item) => [item.name, item.sku, item.category, item.price, item.stock, item.status]) };
  if (type === "Customers") return { header: ["Customer", "Email", "Phone", "Orders", "Total spent", "Registered", "Status"], rows: records.customers.filter((item) => item.registered >= from && item.registered <= to).map((item) => [item.name, item.email, item.phone, item.totalOrders, item.totalSpent, item.registered, item.status]) };
  const revenue = selectedOrders.reduce((sum, item) => sum + item.amount, 0);
  const customerCount = new Set(selectedOrders.map((item) => item.customerId).filter((id) => id !== null)).size;
  const productsById = new Map(records.products.map((product) => [product.id, product]));
  const categorySales = new Map<string, number>();
  for (const order of selectedOrders) {
    const category = order.productId === null ? "Uncategorized" : productsById.get(order.productId)?.category ?? "Uncategorized";
    categorySales.set(category, (categorySales.get(category) ?? 0) + order.amount);
  }
  return { header: ["Metric", "Value", "Detail"], rows: [["Revenue", money(revenue), `${daily.size} days included`], ["Orders", int(selectedOrders.length), "Selected date range"], ["Customers", int(customerCount), "Unique customers"], ...[...categorySales.entries()].sort((a, b) => b[1] - a[1]).map(([category, amount]) => [category, money(amount), "Category sales"])] };
}
