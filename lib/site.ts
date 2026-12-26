import siteJson from "../content/settings/site.json";

export const site: {
  name: string;
  shortName: string;
  url: string;
  description: string;
  phone: string;
  email: string;
  locale: string;
  ogImage: string;
  legalName: string;
  founded: string;
  sameAs: string[];
  social: { linkedin: string; facebook: string; instagram: string };
} = siteJson;

export type SiteConfig = typeof site;

/** International form for tel: links, e.g. +61452214662. */
export const phoneHref = `tel:${site.phone.replace(/\s/g, "").replace(/^0/, "+61")}`;
