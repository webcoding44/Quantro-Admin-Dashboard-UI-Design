import Dashboard from "@/components/Dashboard";
import { getDashboardData } from "@/lib/data";

export default function HomePage() {
  const data = getDashboardData();
  return <Dashboard data={data} />;
}
