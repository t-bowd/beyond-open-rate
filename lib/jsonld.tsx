import { shareImage } from "./share";
import { company, phoneHref, site } from "./site";

const logo = `${site.url}/logo.png`;

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    // ProfessionalService is a LocalBusiness subtype, helps AI engines and
    // Google answer "best email agency in Australia"-style queries by
    // signalling a real service business with a defined service area,
    // not just a generic publisher/organization.
    "@type": ["Organization", "ProfessionalService"],
    name: site.name,
    legalName: company.name,
    alternateName: "Beyond Open Rate",
    identifier: { "@type": "PropertyValue", propertyID: "ABN", value: company.abn },
    url: site.url,
    telephone: phoneHref.replace("tel:", ""),
    email: site.email,
    logo: { "@type": "ImageObject", url: logo, width: 512, height: 512 },
    image: shareImage.url,
    description: site.description,
    foundingDate: site.founded,
    areaServed: { "@type": "Country", name: "Australia" },
    priceRange: "$$",
    sameAs: site.sameAs,
  };
}

export function personSchema(args: {
  name: string;
  jobTitle: string;
  url?: string;
  sameAs?: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: args.name,
    jobTitle: args.jobTitle,
    worksFor: { "@type": "Organization", name: site.legalName, url: site.url },
    ...(args.url ? { url: args.url } : {}),
    ...(args.sameAs?.length ? { sameAs: args.sameAs } : {}),
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: site.url,
    description: site.description,
  };
}

export function serviceSchema(args: {
  name: string;
  description: string;
  slug?: string;
  areaServed?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: args.name,
    description: args.description,
    provider: { "@type": "Organization", name: site.legalName, url: site.url },
    areaServed: args.areaServed ?? "Australia",
    ...(args.slug ? { url: `${site.url}/${args.slug}` } : {}),
  };
}

/** Answers may contain [text](url) links; the schema keeps only the text. */
export function faqSchema(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: it.a.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") },
    })),
  };
}

// Named writers on the team, used to attribute Article authorship to a
// real Person (better for E-E-A-T) instead of just the brand Organization.
export const TEAM = {
  Tim: { jobTitle: "Strategic Director", url: `${site.url}/about` },
  Tara: { jobTitle: "Account and Creative Director", url: `${site.url}/about` },
} as const;

export function articleSchema(args: {
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  updatedAt?: string;
  author?: string;
}) {
  const teamMember = args.author ? TEAM[args.author as keyof typeof TEAM] : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: args.title,
    description: args.description,
    url: args.url,
    datePublished: args.publishedAt,
    dateModified: args.updatedAt ?? args.publishedAt,
    author: teamMember
      ? { "@type": "Person", name: args.author, ...teamMember }
      : { "@type": "Organization", name: args.author ?? site.legalName },
    publisher: {
      "@type": "Organization",
      name: site.legalName,
      logo: { "@type": "ImageObject", url: logo },
    },
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}
