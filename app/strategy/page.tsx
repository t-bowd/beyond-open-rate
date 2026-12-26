import ServicePage from "@/components/bm/ServicePage";
import { serviceMetadata } from "@/lib/service-pages";

export const metadata = serviceMetadata("strategy");

export default function StrategyPage() {
  return <ServicePage slug="strategy" />;
}
