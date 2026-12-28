import type { Metadata } from "next";
import homepageData from "@/content/homepage/homepage.json";
import emailLifecycle from "@/content/pages/services/email-lifecycle.json";
import landingPages from "@/content/pages/services/landing-pages.json";
import organicSocial from "@/content/pages/services/organic-social.json";
import paidSocial from "@/content/pages/services/paid-social.json";
import seo from "@/content/pages/services/seo.json";
import { shareTags } from "./share";
import { site } from "./site";

export type ServiceContent = {
  meta: { title: string; description: string };
  hero: { titlePre: string; titleHighlight: string; titlePost: string; sub: string };
  introHeading: string;
  intro: string[];
  benefits: { heading: string; items: { title?: string; body: string }[]; ctaText?: string; ctaHref: string };
  ways?: { heading: string; items: { title: string; body: string }[] };
  guarantee?: { eyebrow: string; headline: string; body: string; ctaText: string; ctaHref: string };
  faq: { q: string; a: string }[];
};

type ServicePage = { content: ServiceContent; schemaName: string; breadcrumb: string };

const PAGES = {
  "seo": { content: seo, schemaName: "SEO services", breadcrumb: "SEO" },
  "organic-social": { content: organicSocial, schemaName: "Organic social media management", breadcrumb: "Organic Social" },
  "paid-social": { content: paidSocial, schemaName: "Paid social advertising", breadcrumb: "Paid Social" },
  "landing-pages": { content: landingPages, schemaName: "Landing page design and copywriting", breadcrumb: "Landing Pages" },
  "email-lifecycle": { content: emailLifecycle, schemaName: "Email & lifecycle marketing", breadcrumb: "Email & Lifecycle" },
} satisfies Record<string, ServicePage>;

export type ServiceSlug = keyof typeof PAGES;

export const serviceSlugs = Object.keys(PAGES);

export function getServicePage(slug: ServiceSlug): ServicePage {
  return PAGES[slug];
}

export function serviceMetadata(slug: ServiceSlug): Metadata {
  const { title, description } = PAGES[slug].content.meta;
  const url = `${site.url}/${slug}`;
  return { title, description, alternates: { canonical: url }, ...shareTags({ title, description, path: `/${slug}` }) };
}

/** The other channels, using their names and summaries from the homepage. */
export function relatedServices(slug: ServiceSlug) {
  return homepageData.services.items.filter((s) => s.href !== `/${slug}`);
}
