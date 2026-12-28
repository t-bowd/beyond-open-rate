import ServicePage from "@/components/bm/ServicePage";
import { serviceMetadata } from "@/lib/service-pages";

export const metadata = serviceMetadata("paid-social");

export default function PaidSocialPage() {
  return <ServicePage slug="paid-social" />;
}
