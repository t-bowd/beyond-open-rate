import ServicePage from "@/components/bm/ServicePage";
import { serviceMetadata } from "@/lib/service-pages";

export const metadata = serviceMetadata("seo");

export default function SeoPage() {
  return <ServicePage slug="seo" />;
}
