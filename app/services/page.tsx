import type { Metadata } from "next";
import CtaLink from "@/components/CtaLink";
import Channels from "@/components/bm/Channels";
import Closing from "@/components/bm/Closing";
import Hero from "@/components/bm/Hero";
import Steps from "@/components/bm/Steps";
import { JsonLd, breadcrumbSchema } from "@/lib/jsonld";
import homepageData from "@/content/homepage/homepage.json";
import { site } from "@/lib/site";
import { shareTags } from "@/lib/share";

const title = "Digital marketing services, Australia";
const description =
  "SEO, organic social, paid social, landing pages and email for Australian businesses. Planned together and measured against revenue. Start with one channel or run all five.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/services" },
  ...shareTags({ title, description, path: "/services" }),
};

export default function ServicesPage() {
  return (
    <div className="bm bm-page">
      <Hero
        label="Services"
        titlePre="Five channels."
        titleHighlight="One plan."
        sub="SEO, organic social, paid social, landing pages and email, planned together and measured against revenue. Start with the one or two that will make the biggest difference."
      >
        <CtaLink className="bm-btn" href="/strategy-session" label="contact_cta" location="hero">{homepageData.closing.ctaText}</CtaLink>
      </Hero>
      <Channels />
      <Steps />
      <Closing />

      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: site.url },
          { name: "Services", url: `${site.url}/services` },
        ])}
      />
    </div>
  );
}
