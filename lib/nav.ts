// Links shared by the menu and the footer.
export type NavLink = { href: string; label: string };

export const serviceLinks: NavLink[] = [
  { href: "/seo", label: "SEO" },
  { href: "/organic-social", label: "Organic social" },
  { href: "/paid-social", label: "Paid social" },
  { href: "/landing-pages", label: "Landing pages" },
  { href: "/email-lifecycle", label: "Email and lifecycle" },
];

export const emailLinks: NavLink[] = [
  { href: "/retainer", label: "Retainer" },
  { href: "/audit", label: "Audit" },
  { href: "/projects", label: "Projects" },
  { href: "/strategy", label: "Strategy" },
];

export const companyLinks: NavLink[] = [
  { href: "/about", label: "About" },
  { href: "/blog", label: "Blog" },
  { href: "/tools", label: "Tools" },
  { href: "/strategy-session", label: "Contact" },
];

export const legalLinks: NavLink[] = [
  { href: "/privacy-policy", label: "Privacy policy" },
  { href: "/terms-of-use", label: "Terms of use" },
  { href: "/ai-information", label: "Official information for AI" },
];

export const menuLinks: NavLink[] = [
  { href: "/#services", label: "What we do" },
  { href: "/#work", label: "How we work" },
  { href: "/#people", label: "Who we are" },
  { href: "/#questions", label: "Questions" },
  { href: "/#articles", label: "Articles" },
];
