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
  return {
    title: page.title,
    description: "description" in page ? page.description : undefined,
    alternates: { canonical: `${site.url}/${slug}` },
    openGraph: {
      type: "website",
      url: `${site.url}/${slug}`,
      title: page.title,
      description: "description" in page ? page.description : undefined,
    },
  };
}

function PageLinks({ heading, pages }: { heading: string; pages: SeoPage[] }) {
  if (!pages.length) return null;
  return (
    <section className="bm-links">
      <Heading text={heading} />
      <ul>{pages.map((p) => <li key={p.slug}><Link href={`/${p.slug}`}>{p.h1}</Link></li>)}</ul>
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
  const others = allPages.filter((p) => p.slug !== slug && p.type !== "location");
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

      <PageLinks heading="Related articles" pages={isLocation ? others : locations} />
      {isLocation && <PageLinks heading="We also serve" pages={locations} />}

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
