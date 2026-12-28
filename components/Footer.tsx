"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import homepageData from "@/content/homepage/homepage.json";
import { companyLinks, legalLinks, serviceLinks, type NavLink } from "@/lib/nav";
import { onlySiteNotice, phoneHref, site } from "@/lib/site";

const { footer } = homepageData;

function Column({ heading, links }: { heading: string; links: NavLink[] }) {
  return (
    <div>
      <h3>{heading}</h3>
      <ul>
        {links.map((l) => (
          <li key={l.href}><Link href={l.href}>{l.label}</Link></li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const pathname = usePathname();

  if (pathname === "/strategy-session") return null;

  return (
    <footer className="bm bm-footer bm-violet">
      <div className="bm-foot">
        <div className="bm-foot-about">
          <p className="bm-lead">{footer.taglineLine1}<br />{footer.taglineLine2}</p>
          <p>
            <a href={phoneHref}>{site.phone}</a><br />
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </p>
        </div>
        <Column heading="Services" links={[...serviceLinks, { href: "/services", label: "All services" }]} />
        <Column heading="Beyond Marketing" links={companyLinks} />
        <div>
          <h3>Follow</h3>
          <ul>
            <li><a href={site.social.linkedin} target="_blank" rel="me noopener noreferrer">LinkedIn</a></li>
            <li><a href={site.social.instagram} target="_blank" rel="me noopener noreferrer">Instagram</a></li>
            <li><a href={site.social.facebook} target="_blank" rel="me noopener noreferrer">Facebook</a></li>
          </ul>
        </div>
      </div>
      <p className="bm-mark bm-big" aria-hidden="true">Beyond Marketing</p>
      <p className="bm-legal-note">{onlySiteNotice}</p>
      <p className="bm-legal">
        <span>© {new Date().getFullYear()} Beyond Marketing</span>
        {legalLinks.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
      </p>
    </footer>
  );
}
