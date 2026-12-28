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

/** The registered company, as in the privacy policy and terms of use. `site.legalName` is the brand name. */
export const company = { name: "Beyond Marketing Australia Pty Ltd", abn: "71 703 925 357" };

export const onlySiteNotice = `${company.name} operates only at beyondmarketing.com.au.`;

export type SiteConfig = typeof site;

/** International form for tel: links, e.g. +61452214662. */
export const phoneHref = `tel:${site.phone.replace(/\s/g, "").replace(/^0/, "+61")}`;
