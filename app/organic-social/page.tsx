import ServicePage from "@/components/bm/ServicePage";
import { serviceMetadata } from "@/lib/service-pages";

export const metadata = serviceMetadata("organic-social");

export default function OrganicSocialPage() {
  return <ServicePage slug="organic-social" />;
}
