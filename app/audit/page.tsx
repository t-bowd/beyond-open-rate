import ServicePage from "@/components/bm/ServicePage";
import { serviceMetadata } from "@/lib/service-pages";

export const metadata = serviceMetadata("audit");

export default function AuditPage() {
  return <ServicePage slug="audit" />;
}
