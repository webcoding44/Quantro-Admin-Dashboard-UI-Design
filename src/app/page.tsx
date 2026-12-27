import Dashboard from "@/components/Dashboard";
import { getMapData } from "@/lib/map";

export default function HomePage() {
  return <Dashboard map={getMapData()} />;
}
