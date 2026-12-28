import ServicePage from "@/components/bm/ServicePage";
import { serviceMetadata } from "@/lib/service-pages";

export const metadata = serviceMetadata("landing-pages");

export default function LandingPagesPage() {
  return <ServicePage slug="landing-pages" />;
}
