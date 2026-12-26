import ServicePage from "@/components/bm/ServicePage";
import { serviceMetadata } from "@/lib/service-pages";

export const metadata = serviceMetadata("projects");

export default function ProjectsPage() {
  return <ServicePage slug="projects" />;
}
