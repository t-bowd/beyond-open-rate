import type { Metadata } from "next";
import Link from "next/link";
import Closing from "@/components/bm/Closing";
import Heading from "@/components/bm/Heading";
import Hero from "@/components/bm/Hero";
import { JsonLd, breadcrumbSchema } from "@/lib/jsonld";
import { site } from "@/lib/site";
import { shareTags } from "@/lib/share";

const title = "Free email marketing tools for Australian businesses";
const description =
  "Free diagnostic tools to audit your email program. See where your automations, deliverability, and segmentation are losing you revenue.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tools" },
  ...shareTags({ title, description, path: "/tools" }),
};

const tools = [
  {
    slug: "email-audit",
    title: "Email program audit",
    description:
      "Ten quick questions on your current setup. We score where you are and give you a tailored set of next moves.",
    cta: "Take the audit",
  },
];

export default function ToolsPage() {
  return (
    <div className="bm bm-page">
      <Hero
        label="Tools"
        titleHighlight="Tools"
        titlePost=" to improve your email program."
        sub="Practical diagnostics that show you where your email program stands, and what to actually do about it."
      />

      {tools.map((t) => (
        <section key={t.slug} data-screen-label={t.title}>
          <div className="bm-pitch bm-pitch-service">
            <Heading text={t.title} />
            <div className="bm-lead">
              <p>{t.description}</p>
              <div className="bm-acts bm-acts-left"><Link href={`/tools/${t.slug}`} className="bm-btn">{t.cta}</Link></div>
            </div>
          </div>
        </section>
      ))}

      <Closing />

      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: site.url },
          { name: "Tools", url: `${site.url}/tools` },
        ])}
      />
    </div>
  );
}
