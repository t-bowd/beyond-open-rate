import Link from "next/link";
import Closing from "@/components/bm/Closing";
import Heading from "@/components/bm/Heading";
import Hero from "@/components/bm/Hero";
import Questions from "@/components/bm/Questions";
import Vow from "@/components/bm/Vow";
import homepageData from "@/content/homepage/homepage.json";
import type { Block, LandingPage } from "@/lib/landing-pages";

function button(text?: string, href?: string) {
  return text && href ? <Link className="bm-btn" href={href}>{text}</Link> : undefined;
}

function renderBlock(b: Block, i: number) {
  switch (b._template) {
    case "pageHero":
      return (
        <Hero key={i} label={b.label || "Hero"} pill={b.label} titlePre={b.titlePre} titleHighlight={b.titleHighlight} titlePost={b.titlePost} sub={b.sub}>
          {button(b.ctaText, b.ctaHref)}
          {b.microCopy && <p className="bm-micro">{b.microCopy}</p>}
        </Hero>
      );
    case "textSection":
      return (
        <section key={i}>
          <div className="bm-pitch bm-pitch-service">
            <Heading text={b.heading ?? ""} />
            <div className="bm-lead">{b.paragraphs.map((p) => <p key={p}>{p}</p>)}</div>
          </div>
        </section>
      );
    case "benefitsList": {
      const cta = button(b.ctaText, b.ctaHref);
      return (
        <section className="bm-gets" key={i}>
          <Heading text={b.heading} />
          <ul>{b.items.map((item) => <li key={item}>{item}</li>)}</ul>
          {cta && <div className="bm-acts">{cta}</div>}
        </section>
      );
    }
    case "guaranteeBand": {
      const g = homepageData.guarantee;
      return <Vow key={i} label="Guarantee" eyebrow={g.eyebrow} heading={g.headline} body={g.body}>{button(g.ctaText, g.ctaHref)}</Vow>;
    }
    case "splitOffer":
      return (
        <section className="bm-pair" data-screen-label="Split offer" key={i}>
          {homepageData.splitOffer.offers.map((o) => (
            <div key={o.id}>
              <Heading text={o.title} />
              <p>{o.body}</p>
              <div className="bm-acts bm-acts-left">{button(o.ctaText, o.ctaHref)}</div>
            </div>
          ))}
        </section>
      );
    case "faqSection":
      return <Questions key={i} heading={b.heading ?? "Your questions answered"} items={b.questions} />;
    case "finalCta":
      return <Closing key={i} text={homepageData.finalCta} />;
    // Customer reviews are held back from the new design for now.
    // The stored reviews are in content/settings/testimonials.json.
    case "testimonials":
    default:
      return null;
  }
}

export default function LandingPageRenderer({ page }: { page: LandingPage }) {
  const closes = page.blocks.some((b) => b._template === "finalCta");
  return (
    <div className="bm bm-page">
      {page.blocks.map(renderBlock)}
      {!closes && <Closing />}
    </div>
  );
}
