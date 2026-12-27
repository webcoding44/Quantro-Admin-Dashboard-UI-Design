import { getMapData, projectPoint } from "./map";
import type { DashboardData, Period } from "./types";

const DECEMBER_REVENUE = [
  8400, 7600, 6800, 6200, 6900, 8200, 9800, 10900, 9600, 8300, 7400, 7200, 8100, 9300, 10200,
  10800, 10100, 11200, 12900, 14220, 12600, 10400, 9100, 8600, 9400, 10800, 11600, 10900, 10100,
  10700, 11800,
];

const KPI_VALUES = [
  ["this", "revenue", 84320, 12.5],
  ["this", "orders", 2568, 8.4],
  ["this", "customers", 1245, 16.2],
  ["this", "conversion", 3.6, -0.8],
  ["last", "revenue", 74960, 9.1],
  ["last", "orders", 2369, 5.2],
  ["last", "customers", 1071, 11.4],
  ["last", "conversion", 3.7, 0.3],
  ["week", "revenue", 19840, 6.8],
  ["week", "orders", 604, 4.1],
  ["week", "customers", 287, 9.6],
  ["week", "conversion", 3.4, -0.2],
] as const;

const CATEGORIES = [
  ["Electronics", "#F59E0B"],
  ["Fashion", "#FFCB47"],
  ["Home & Living", "#111111"],
  ["Beauty", "#A3A3A3"],
  ["Others", "#D4D4D8"],
] as const;

const CATEGORY_SHARES: Record<Period, { total: number; shares: number[] }> = {
  this: { total: 84300, shares: [38, 24, 18, 12, 8] },
  last: { total: 74960, shares: [35, 26, 17, 13, 9] },
  week: { total: 19840, shares: [41, 22, 19, 10, 8] },
};

const LOCATIONS = [
  ["United States", -98, 39, 1245],
  ["Canada", -106, 56, 331],
  ["Brazil", -51.9, -14.2, 372],
  ["United Kingdom", -2, 54, 612],
  ["Germany", 10.4, 51.1, 540],
  ["South Africa", 24, -29, 120],
  ["United Arab Emirates", 54, 24, 144],
  ["Iran", 53.7, 32.4, 96],
  ["India", 78.9, 21, 488],
  ["Japan", 138, 36, 258],
  ["Australia", 134, -25.7, 296],
] as const;

const PRODUCTS = [
  ["Wireless Headphones", "🎧", "/img/headphones.jpg", 1245, 24900, 12],
  ["Smart Watch", "⌚", "/img/watch.jpg", 980, 19600, 8],
  ["Running Shoes", "👟", "/img/shoes.jpg", 764, 15280, 5],
  ["Sunglasses", "🕶️", "/img/sunglasses.jpg", 620, 12400, 3],
  ["Leather Backpack", "🎒", null, 548, 10960, -2],
  ["Bluetooth Speaker", "🔊", null, 502, 10040, 9],
  ["Desk Lamp", "💡", null, 431, 6465, 4],
] as const;

const ORDERS = [
  ["#12345", "John Doe", 120, "Completed"],
  ["#12344", "Sarah Miller", 80, "Processing"],
  ["#12343", "Robert Lee", 250, "Completed"],
  ["#12342", "Emma Parker", 65, "Pending"],
  ["#12341", "Michael Chen", 310, "Completed"],
  ["#12340", "Olivia Brown", 95, "Processing"],
  ["#12339", "Daniel Kim", 140, "Pending"],
  ["#12338", "Sophia Davis", 205, "Completed"],
] as const;

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function buildDaily() {
  const rows: DashboardData["daily"] = [];
  for (let i = 0; i < 30; i++) {
    const raw =
      6800 + 2600 * Math.sin(i / 2.7) + 1200 * Math.sin(i / 1.3 + 1) + i * 70 + (i === 17 ? 2400 : 0);
    const revenue = Math.round(raw / 10) * 10;
    rows.push({
      day: `2023-11-${pad(i + 1)}`,
      revenue,
      orders: Math.round(revenue / (108 + 10 * Math.sin(i * 1.7))),
    });
  }
  DECEMBER_REVENUE.forEach((revenue, i) => {
    rows.push({
      day: `2023-12-${pad(i + 1)}`,
      revenue,
      orders: Math.round(revenue / (110 + 9 * Math.sin(i * 1.3))),
    });
  });
  return rows;
}

function spark(seed: number, rising = true) {
  return Array.from({ length: 14 }, (_, i) => {
    const trend = rising ? i * 4.2 : 18 - i * 0.6;
    return Math.round(30 + trend + 14 * Math.sin(i / 1.6 + seed) + 7 * Math.sin(i * 1.9 + seed * 2));
  });
}

export function getDashboardData(): DashboardData {
  const kpis = KPI_VALUES.map(([period, key, value, change], index) => ({
    period,
    key,
    value,
    change,
    spark: spark(index + 1, index !== 11),
  }));
  const categories = (Object.keys(CATEGORY_SHARES) as Period[]).flatMap((period) => {
    const { total, shares } = CATEGORY_SHARES[period];
    return CATEGORIES.map(([name, color], position) => ({
      period,
      name,
      color,
      amount: Math.round((total * shares[position]) / 100),
      position,
    }));
  });
  const factors: Record<Period, number> = { this: 1, last: 0.86, week: 0.23 };
  const locations = (Object.keys(factors) as Period[]).flatMap((period) =>
    LOCATIONS.map(([country, lng, lat, customers], index) => {
      const [x, y] = projectPoint(lng, lat);
      return {
        period,
        country,
        customers: Math.max(
          8,
          Math.round(customers * factors[period] * (1 + 0.08 * Math.sin(index * 2.3 + factors[period] * 9))),
        ),
        x,
        y,
      };
    }),
  );

  return {
    kpis,
    daily: buildDaily(),
    categories,
    products: PRODUCTS.map(([name, emoji, image, orders, revenue, growth], index) => ({
      id: index + 1,
      name,
      emoji,
      image,
      orders,
      revenue,
      growth,
    })),
    orders: ORDERS.map(([code, customer, amount, status], index) => ({
      id: index + 1,
      code,
      customer,
      amount,
      status,
    })),
    locations,
    map: getMapData(),
  };
}
