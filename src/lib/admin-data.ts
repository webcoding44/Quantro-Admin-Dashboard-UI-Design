export type OrderState = "Pending" | "Processing" | "Completed" | "Cancelled";
export type PaymentState = "Paid" | "Pending" | "Refunded";
export type ProductState = "Active" | "Draft" | "Archived";
export type CustomerState = "Active" | "Inactive";
export type CampaignState = "Active" | "Paused" | "Scheduled" | "Completed";

export type AdminOrder = {
  id: string;
  customerId: number | null;
  productId: number | null;
  customer: string;
  email: string;
  product: string;
  date: string;
  amount: number;
  payment: PaymentState;
  status: OrderState;
};
export type AdminProduct = { id: number; name: string; sku: string; category: string; price: number; stock: number; status: ProductState; emoji: string; description: string };
export type AdminCustomer = { id: number; name: string; email: string; phone: string; totalOrders: number; totalSpent: number; registered: string; status: CustomerState };
export type Campaign = { id: number; name: string; type: "Email" | "Social" | "Paid search" | "Referral"; startDate: string; endDate: string; budget: number; reach: number; conversions: number; status: CampaignState };
export type GeneratedReport = { id: number; name: string; type: "Sales" | "Revenue" | "Orders" | "Products" | "Customers"; from: string; to: string; generated: string; header: string[]; rows: unknown[][] };
export type DemoSettings = { storeName: string; storeEmail: string; storePhone: string; address: string; currency: string; timezone: string; name: string; email: string; emailNotifications: boolean; orderNotifications: boolean; marketingNotifications: boolean; language: string; theme: string; dashboardPeriod: string; sessionTimeout: string };

const PRODUCTS: AdminProduct[] = [
  { id: 1, name: "Wireless Headphones", sku: "QW-1001", category: "Electronics", price: 79, stock: 42, status: "Active", emoji: "\u{1F3A7}", description: "Wireless over-ear headphones with a comfortable fit and clear everyday sound." },
  { id: 2, name: "Smart Watch", sku: "QW-1002", category: "Electronics", price: 149, stock: 18, status: "Active", emoji: "\u{231A}", description: "A lightweight smart watch with activity tracking and a bright display." },
  { id: 3, name: "Running Shoes", sku: "QW-2001", category: "Apparel", price: 95, stock: 6, status: "Active", emoji: "\u{1F45F}", description: "Everyday running shoes with a cushioned sole and breathable upper." },
  { id: 4, name: "Sunglasses", sku: "QW-2002", category: "Accessories", price: 58, stock: 0, status: "Archived", emoji: "\u{1F576}\u{FE0F}", description: "Classic lightweight sunglasses with a protective tinted lens." },
  { id: 5, name: "Leather Backpack", sku: "QW-3001", category: "Accessories", price: 125, stock: 23, status: "Active", emoji: "\u{1F392}", description: "A durable daily backpack with a padded laptop compartment." },
  { id: 6, name: "Bluetooth Speaker", sku: "QW-1003", category: "Electronics", price: 64, stock: 4, status: "Active", emoji: "\u{1F50A}", description: "Portable Bluetooth speaker with a compact weather-resistant body." },
  { id: 7, name: "Desk Lamp", sku: "QW-4001", category: "Home", price: 42, stock: 31, status: "Active", emoji: "\u{1F4A1}", description: "Adjustable desk lamp with warm and cool light settings." },
  { id: 8, name: "Ceramic Planter", sku: "QW-4002", category: "Home", price: 28, stock: 16, status: "Draft", emoji: "\u{1FAB4}", description: "Minimal ceramic planter designed for small indoor plants." },
  { id: 9, name: "Cotton Hoodie", sku: "QW-2003", category: "Apparel", price: 72, stock: 12, status: "Active", emoji: "\u{1F9E5}", description: "Soft cotton blend hoodie with a relaxed fit." },
  { id: 10, name: "Travel Mug", sku: "QW-4003", category: "Home", price: 24, stock: 0, status: "Archived", emoji: "\u{2615}", description: "Reusable insulated travel mug with a secure lid." },
];

const CUSTOMER_TOTAL = 2324;
const NOVEMBER_NEW = 1071;
const DECEMBER_NEW = 1245;
const NAMED_CUSTOMERS = [
  ["John Doe", "john.doe@example.test", "+1 (555) 010-2401", "2023-08-12"],
  ["Sarah Miller", "sarah.miller@example.test", "+1 (555) 010-2402", "2023-09-05"],
  ["Robert Lee", "robert.lee@example.test", "+1 (555) 010-2403", "2023-09-28"],
  ["Emma Parker", "emma.parker@example.test", "+1 (555) 010-2404", "2023-10-11"],
  ["Michael Chen", "michael.chen@example.test", "+1 (555) 010-2405", "2023-10-30"],
  ["Olivia Brown", "olivia.brown@example.test", "+1 (555) 010-2406", "2023-11-01"],
  ["Daniel Kim", "daniel.kim@example.test", "+1 (555) 010-2407", "2023-11-03"],
  ["Sophia Davis", "sophia.davis@example.test", "+1 (555) 010-2408", "2023-11-05"],
] as const;

const CUSTOMER_SEED: Omit<AdminCustomer, "totalOrders" | "totalSpent">[] = [
  ...NAMED_CUSTOMERS.map(([name, email, phone, registered], index) => ({ id: index + 1, name, email, phone, registered, status: "Active" as CustomerState })),
  ...Array.from({ length: CUSTOMER_TOTAL - NAMED_CUSTOMERS.length }, (_, index) => {
    const id = index + NAMED_CUSTOMERS.length + 1;
    const decCustomer = id > NAMED_CUSTOMERS.length + NOVEMBER_NEW;
    const registered = decCustomer ? `2023-12-${String(((id * 7) % 31) + 1).padStart(2, "0")}` : `2023-11-${String(((id * 11) % 30) + 1).padStart(2, "0")}`;
    return { id, name: `Demo Customer ${String(id - NAMED_CUSTOMERS.length).padStart(4, "0")}`, email: `customer${id}@example.test`, phone: `+1 (555) 01${String(id % 10)}-${String(1000 + id).slice(-4)}`, registered, status: "Active" as CustomerState };
  }),
];

function categorySequence(counts: number[]) {
  const total = counts.reduce((sum, count) => sum + count, 0);
  const used = counts.map(() => 0);
  return Array.from({ length: total }, (_, index) => {
    let selected = -1;
    let highest = -Infinity;
    for (let category = 0; category < counts.length; category += 1) {
      if (used[category] >= counts[category]) continue;
      const deficit = ((index + 1) * counts[category] / total) - used[category];
      if (deficit > highest) { highest = deficit; selected = category; }
    }
    used[selected] += 1;
    return selected;
  });
}

function productForCategory(category: number, ordinal: number) {
  const ids = [[1, 2, 6], [3, 9], [7, 8, 10], [4, 5]][category];
  return ids[Math.floor(ordinal / 4) % ids.length];
}

function generatePeriodOrders({ prefix, month, count, revenue, days, firstCohort, cohortSize, weekCount = 0, categoryCounts, categoryExtraCounts, weekCategoryCounts = [], weekCategoryExtraCounts = [] }: { prefix: string; month: string; count: number; revenue: number; days: number; firstCohort: number; cohortSize: number; weekCount?: number; categoryCounts?: number[]; categoryExtraCounts?: number[]; weekCategoryCounts?: number[]; weekCategoryExtraCounts?: number[] }) {
  const base = Math.floor(revenue / count);
  const extra = revenue - base * count;
  const weekStart = count - weekCount;
  const totals = categoryCounts ?? [Math.round(count * .38), Math.round(count * .24), Math.round(count * .18), 0];
  if (!categoryCounts) totals[3] = count - totals[0] - totals[1] - totals[2];
  const allExtras = categoryExtraCounts ?? totals.map((_, index) => index === 0 ? extra : 0);
  const weekCounts = weekCount ? weekCategoryCounts : [];
  const firstCounts = weekCount ? totals.map((value, index) => value - (weekCounts[index] ?? 0)) : totals;
  const firstExtras = weekCount ? allExtras.map((value, index) => value - (weekCategoryExtraCounts[index] ?? 0)) : allExtras;
  const firstSequence = categorySequence(firstCounts);
  const weekSequence = weekCount ? categorySequence(weekCounts) : [];
  const firstSeen = firstCounts.map(() => 0);
  const weekSeen = weekCounts.map(() => 0);
  const categoryProductSeen = [0, 0, 0, 0];
  return Array.from({ length: count }, (_, index): AdminOrder => {
    const inWeek = weekCount > 0 && index >= weekStart;
    const offset = inWeek ? index - weekStart : index;
    const allocationCount = inWeek ? weekCount : weekStart || count;
    const dayOffset = inWeek ? Math.floor(offset * 7 / weekCount) + days - 7 : Math.floor(offset * (days - 7 || days) / allocationCount);
    const sequence = inWeek ? weekSequence : firstSequence;
    const category = sequence[offset];
    const perCategoryIndex = inWeek ? weekSeen[category]++ : firstSeen[category]++;
    const addOne = inWeek ? perCategoryIndex < (weekCategoryExtraCounts[category] ?? 0) : perCategoryIndex < firstExtras[category];
    const customerId = firstCohort + (index % cohortSize);
    const productId = productForCategory(category, categoryProductSeen[category]++);
    const customer = CUSTOMER_SEED[customerId - 1];
    const product = PRODUCTS.find((item) => item.id === productId)!;
    const statusNumber = (index * 13 + (month === "11" ? 7 : 3)) % 100;
    const status: OrderState = statusNumber < 3 ? "Cancelled" : statusNumber < 12 ? "Pending" : statusNumber < 31 ? "Processing" : "Completed";
    const payment: PaymentState = status === "Cancelled" ? "Refunded" : status === "Pending" ? "Pending" : "Paid";
    const day = String(Math.min(days, Math.max(1, dayOffset + 1))).padStart(2, "0");
    return {
      id: `QT-${prefix}${String(index + 1).padStart(5, "0")}`,
      customerId,
      productId,
      customer: customer.name,
      email: customer.email,
      product: product.name,
      date: `2023-${month}-${day}`,
      amount: base + (addOne ? 1 : 0),
      payment,
      status,
    };
  });
}

const DECEMBER_ORDERS = generatePeriodOrders({ prefix: "12", month: "12", count: 2568, revenue: 84320, days: 31, firstCohort: 1080, cohortSize: DECEMBER_NEW, weekCount: 604, categoryCounts: [976, 616, 462, 514], categoryExtraCounts: [810, 525, 393, 416], weekCategoryCounts: [230, 145, 108, 121], weekCategoryExtraCounts: [192, 125, 92, 103] });
const NOVEMBER_ORDERS = generatePeriodOrders({ prefix: "11", month: "11", count: 2369, revenue: 74960, days: 30, firstCohort: 9, cohortSize: NOVEMBER_NEW, categoryCounts: [900, 568, 426, 475], categoryExtraCounts: [580, 365, 275, 301] });

export const MOCK_ORDERS: AdminOrder[] = [...DECEMBER_ORDERS, ...NOVEMBER_ORDERS];
export const MOCK_PRODUCTS: AdminProduct[] = PRODUCTS;
const CUSTOMER_TOTALS = MOCK_ORDERS.reduce((totals, order) => {
  if (order.customerId !== null) {
    const current = totals.get(order.customerId) ?? { count: 0, spent: 0 };
    totals.set(order.customerId, { count: current.count + 1, spent: current.spent + order.amount });
  }
  return totals;
}, new Map<number, { count: number; spent: number }>());
export const MOCK_CUSTOMERS: AdminCustomer[] = CUSTOMER_SEED.map((customer) => {
  const aggregate = CUSTOMER_TOTALS.get(customer.id) ?? { count: 0, spent: 0 };
  return { ...customer, totalOrders: aggregate.count, totalSpent: aggregate.spent };
});

export const MOCK_CAMPAIGNS: Campaign[] = [
  { id: 1, name: "Winter storefront", type: "Email", startDate: "2023-12-01", endDate: "2023-12-31", budget: 4200, reach: 8420, conversions: 312, status: "Active" },
  { id: 2, name: "Seasonal essentials", type: "Social", startDate: "2023-12-04", endDate: "2023-12-28", budget: 2800, reach: 7180, conversions: 248, status: "Active" },
  { id: 3, name: "Returning customer offer", type: "Email", startDate: "2023-12-10", endDate: "2024-01-10", budget: 1600, reach: 6240, conversions: 221, status: "Paused" },
  { id: 4, name: "New arrivals search", type: "Paid search", startDate: "2023-12-15", endDate: "2024-01-15", budget: 3500, reach: 6620, conversions: 184, status: "Active" },
  { id: 5, name: "Community referral", type: "Referral", startDate: "2024-01-05", endDate: "2024-01-31", budget: 900, reach: 2840, conversions: 96, status: "Scheduled" },
];

export type DemoState = { orders: AdminOrder[]; products: AdminProduct[]; customers: AdminCustomer[]; campaigns: Campaign[]; reports: GeneratedReport[]; settings: DemoSettings };
export const INITIAL_SETTINGS: DemoSettings = { storeName: "Quantro Store", storeEmail: "hello@quantro.example", storePhone: "+1 (555) 010-1000", address: "248 Market Street, Portland, OR 97204", currency: "USD", timezone: "America/Los_Angeles", name: "Alex Carter", email: "alex.carter@example.test", emailNotifications: true, orderNotifications: true, marketingNotifications: false, language: "English", theme: "Light", dashboardPeriod: "This month", sessionTimeout: "30 minutes" };
export const INITIAL_DEMO_STATE: DemoState = { orders: MOCK_ORDERS, products: MOCK_PRODUCTS, customers: MOCK_CUSTOMERS, campaigns: MOCK_CAMPAIGNS, reports: [], settings: INITIAL_SETTINGS };
export const DEMO_STORAGE_KEY = "quantro-demo-state-v1";
