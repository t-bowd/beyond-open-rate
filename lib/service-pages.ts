import type { Metadata } from "next";
import homepageData from "@/content/homepage/homepage.json";
import audit from "@/content/pages/services/audit.json";
import emailLifecycle from "@/content/pages/services/email-lifecycle.json";
import projects from "@/content/pages/services/foundations.json";
import landingPages from "@/content/pages/services/landing-pages.json";
import organicSocial from "@/content/pages/services/organic-social.json";
import paidSocial from "@/content/pages/services/paid-social.json";
import retainer from "@/content/pages/services/retainer.json";
import seo from "@/content/pages/services/seo.json";
import strategy from "@/content/pages/services/strategy.json";
import { site } from "./site";

export type ServiceContent = {
  meta: { title: string; description: string };
  hero: { label: string; titlePre: string; titleHighlight: string; titlePost: string; sub: string };
  introHeading: string;
  intro: string[];
  benefits: { heading: string; items: { title?: string; body: string }[]; ctaText?: string; ctaHref: string };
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
  "retainer": { content: retainer, schemaName: "Email marketing retainer", breadcrumb: "Email retainer" },
  "audit": { content: audit, schemaName: "Email marketing audit", breadcrumb: "Email audit" },
  // Projects used to be called Foundations, and its content file still is
  "projects": { content: projects, schemaName: "Email projects", breadcrumb: "Email projects" },
  "strategy": { content: strategy, schemaName: "Email strategy session", breadcrumb: "Email strategy" },
} satisfies Record<string, ServicePage>;

export type ServiceSlug = keyof typeof PAGES;

export function getServicePage(slug: ServiceSlug): ServicePage {
  return PAGES[slug];
}

export function serviceMetadata(slug: ServiceSlug): Metadata {
  const { title, description } = PAGES[slug].content.meta;
  const url = `${site.url}/${slug}`;
  return { title, description, alternates: { canonical: url }, openGraph: { type: "website", url, title, description } };
}

const EMAIL_PAGES: ServiceSlug[] = ["retainer", "audit", "projects", "strategy"];

/** Channels link to the other channels. Email pages link to the other ways to work on email. */
export function relatedServices(slug: ServiceSlug) {
  const channels = homepageData.services.items.map(({ href, name, body }) => ({ href, name, body }));
  if (slug !== "email-lifecycle" && !EMAIL_PAGES.includes(slug)) return channels.filter((c) => c.href !== `/${slug}`);
  const email = EMAIL_PAGES.filter((s) => s !== slug).map((s) => {
    const { hero } = PAGES[s].content;
    return { href: `/${s}`, name: hero.label, body: hero.sub };
  });
  return [...channels.filter((c) => c.href === "/email-lifecycle" && slug !== "email-lifecycle"), ...email];
}
