import ServicePage from "@/components/bm/ServicePage";
import { serviceMetadata } from "@/lib/service-pages";

export const metadata = serviceMetadata("email-lifecycle");

export default function EmailLifecyclePage() {
  return <ServicePage slug="email-lifecycle" />;
}
