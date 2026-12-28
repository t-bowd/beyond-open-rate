import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import CtaLink from "@/components/CtaLink";
import LandingPageRenderer from "@/components/LandingPageRenderer";
import Article from "@/components/bm/Article";
import Closing from "@/components/bm/Closing";
import Heading from "@/components/bm/Heading";
import Hero from "@/components/bm/Hero";
import Questions from "@/components/bm/Questions";
import Vow from "@/components/bm/Vow";
import { JsonLd, breadcrumbSchema, faqSchema, serviceSchema } from "@/lib/jsonld";
import { getAllSeoPages, getSeoPage, type SeoPage } from "@/lib/seo-pages";
import { getAllLandingPages, getLandingPage } from "@/lib/landing-pages";
import { shareTags } from "@/lib/share";
import { serviceLinks, type NavLink } from "@/lib/nav";
import { site } from "@/lib/site";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const [seoPages, landingPages] = await Promise.all([getAllSeoPages(), getAllLandingPages()]);
  return [...seoPages.map((p) => ({ slug: p.slug })), ...landingPages.map((p) => ({ slug: p.slug }))];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [landing, seo] = await Promise.all([getLandingPage(slug), getSeoPage(slug)]);
  const page = landing ?? seo;
  if (!page) return {};
  const { title } = page;
  const description = "description" in page ? page.description : undefined;
  return {
    title,
    description,
    alternates: { canonical: `${site.url}/${slug}` },
    ...shareTags({ title, description, path: `/${slug}` }),
  };
}

const toLinks = (pages: SeoPage[]): NavLink[] => pages.map((p) => ({ href: `/${p.slug}`, label: p.h1 }));

function PageLinks({ heading, links }: { heading: string; links: NavLink[] }) {
  if (!links.length) return null;
  return (
    <section className="bm-links">
      <Heading text={heading} />
      <ul>{links.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul>
    </section>
  );
}

export default async function SearchPage({ params }: PageProps) {
  const { slug } = await params;

  const landingPage = await getLandingPage(slug);
  if (landingPage) return <LandingPageRenderer page={landingPage} />;

  const [page, allPages] = await Promise.all([getSeoPage(slug), getAllSeoPages()]);
  if (!page) notFound();

  const url = `${site.url}/${slug}`;
  const isLocation = page.type === "location";
  const locations = allPages.filter((p) => p.slug !== slug && p.type === "location");
  const isFullFunnel = page.service === "full-funnel";
  const fullFunnel = allPages.filter((p) => p.slug !== slug && p.service === "full-funnel");
  const others = allPages.filter((p) => p.slug !== slug && p.type !== "location" && p.service !== "full-funnel");
  const isEmail = !page.service || page.service === "email";

  return (
    <div className="bm bm-page">
      <Hero label={page.h1} titlePre={page.h1} sub={page.heroSub}>
        {isEmail ? (
          <>
            <CtaLink className="bm-btn" href="/tools/email-audit" label="audit_cta" location="hero">Score your email program</CtaLink>
            <CtaLink className="bm-under" href="/strategy-session" label="contact_cta" location="hero">Talk to us</CtaLink>
          </>
        ) : (
          <CtaLink className="bm-btn" href="/strategy-session" label="contact_cta" location="hero">Book your free session</CtaLink>
        )}
      </Hero>

      <Article source={page.content} />

      {isEmail ? (
        <Vow
          label="Next step"
          heading="Not sure where to start?"
          body="Take the free 3-minute audit. Ten questions on your automations, deliverability, and segmentation, and a scored breakdown of what to fix first."
        >
          <CtaLink className="bm-btn" href="/tools/email-audit" label="audit_cta" location="mid_page">Start the free audit</CtaLink>
        </Vow>
      ) : (
        <Vow
          label="Next step"
          heading="Not sure where to start?"
          body="Book a free 30-minute strategy session. We will look at where your marketing stands and where it is losing money, and tell you what to fix first."
        >
          <CtaLink className="bm-btn" href="/strategy-session" label="contact_cta" location="mid_page">Book your free session</CtaLink>
        </Vow>
      )}

      {page.faq && page.faq.length > 0 && <Questions heading="Your questions answered" items={page.faq} />}

      {isFullFunnel ? (
        <PageLinks heading="Our services" links={[...serviceLinks, ...toLinks(fullFunnel)]} />
      ) : (
        <PageLinks heading="Related articles" links={toLinks(isLocation ? others : locations)} />
      )}
      {isLocation && <PageLinks heading="We also serve" links={toLinks(locations)} />}

      <Closing />

      <JsonLd
        data={serviceSchema({
          name: page.h1,
          description: page.description,
          ...(page.location ? { areaServed: page.location } : {}),
        })}
      />
      <JsonLd data={breadcrumbSchema([{ name: "Home", url: site.url }, { name: page.h1, url }])} />
      {page.faq && page.faq.length > 0 && <JsonLd data={faqSchema(page.faq)} />}
    </div>
  );
}
