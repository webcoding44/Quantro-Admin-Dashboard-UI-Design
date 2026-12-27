import { INITIAL_DEMO_STATE } from "./admin-data";
import type { DashboardData, Period } from "./types";
import { getMapData } from "./map";
import { buildDashboardData } from "./dashboard-data";

/** Server-side seed data helper. Client pages should use DemoStore and buildDashboardData. */
export function getDashboardData(): DashboardData {
  return buildDashboardData(INITIAL_DEMO_STATE, getMapData());
}

export type { Period };
