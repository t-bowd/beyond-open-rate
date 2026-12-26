"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import CtaLink from "@/components/CtaLink";
import { LogoBars } from "@/components/bm/Icons";
import { companyLinks, emailLinks, menuLinks, serviceLinks } from "@/lib/nav";
import { phoneHref, site } from "@/lib/site";

export default function Header() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);

  // While the menu covers the page: lock scrolling, keep keyboard focus out
  // of what's behind it, and let Escape close it.
  useEffect(() => {
    if (!open) return;
    const behind = document.querySelectorAll<HTMLElement>(".bm-top, main, footer");
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuRef.current?.focus();
    };
    behind.forEach((el) => { el.inert = true; });
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      behind.forEach((el) => { el.inert = false; });
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // The booking flow hides navigation so nothing competes with it.
  const isFlow = pathname === "/strategy-session";
  const close = () => setOpen(false);

  return (
    <div className="bm">
      <header className={`bm-top ${isFlow ? "bm-top-flow" : ""}`}>
        {!isFlow && <a className="bm-tel" href={phoneHref}>{site.phone}</a>}
        <Link href="/" className="bm-logo" aria-label="Beyond Marketing home">
          <LogoBars />
          Beyond Marketing
        </Link>
      </header>

      {!isFlow && (
        <>
          <button
            ref={menuRef}
            type="button"
            className="bm-menu"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Close" : "Menu"}
          </button>

          <nav id="site-menu" className={`bm-sheet bm-black ${open ? "open" : ""}`} aria-label="Main">
            <ul className="bm-big">
              {menuLinks.map((l) => (
                <li key={l.href}><Link href={l.href} onClick={close}>{l.label}</Link></li>
              ))}
              <li onClick={close}>
                <CtaLink href="/strategy-session" label="contact_cta" location="menu">Book a free session</CtaLink>
              </li>
            </ul>
            <div className="bm-sheet-side">
              <ul>
                {[...serviceLinks, ...emailLinks].map((l) => (
                  <li key={l.href}><Link href={l.href} onClick={close}>{l.label}</Link></li>
                ))}
              </ul>
              <ul>
                {companyLinks.filter((l) => l.href !== "/strategy-session").map((l) => (
                  <li key={l.href}><Link href={l.href} onClick={close}>{l.label}</Link></li>
                ))}
                <li><a href={site.social.linkedin} target="_blank" rel="me noopener noreferrer">LinkedIn</a></li>
                <li><a href={site.social.instagram} target="_blank" rel="me noopener noreferrer">Instagram</a></li>
                <li><a href={site.social.facebook} target="_blank" rel="me noopener noreferrer">Facebook</a></li>
              </ul>
              <p className="bm-lead">
                <a href={phoneHref}>{site.phone}</a><br />
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </p>
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
