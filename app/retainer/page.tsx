import ServicePage from "@/components/bm/ServicePage";
import { serviceMetadata } from "@/lib/service-pages";

export const metadata = serviceMetadata("retainer");

export default function RetainerPage() {
  return <ServicePage slug="retainer" />;
}
