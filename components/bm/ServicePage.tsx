import Link from "next/link";
import CtaLink from "@/components/CtaLink";
import homepageData from "@/content/homepage/homepage.json";
import shared from "@/content/settings/service-pages.json";
import { JsonLd, breadcrumbSchema, faqSchema, serviceSchema } from "@/lib/jsonld";
import { getServicePage, relatedServices, type ServiceSlug } from "@/lib/service-pages";
import { site } from "@/lib/site";
import Closing from "./Closing";
import Heading from "./Heading";
import { DiagonalArrow } from "./Icons";
import Questions from "./Questions";

/** Stops hyphenated words such as "first-time" splitting across lines. */
function unbroken(text: string) {
  return text.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span className="bm-nobr" key={i}>{part}</span> : part));
}

/** Turns [text](https://...) into a link, for source notes. */
function withLinks(text: string) {
  return text.split(/(\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    return link ? <a href={link[2]} key={i}>{link[1]}</a> : part;
  });
}

/** Every service page. Text comes from content/pages/services. */
export default function ServicePage({ slug }: { slug: ServiceSlug }) {
  const { content, schemaName, breadcrumb } = getServicePage(slug);
  const { meta, hero, introHeading, intro, benefits, ways, guarantee, faq } = content;
  const headlineLength = (hero.titlePre + hero.titleHighlight + hero.titlePost).length;
  const titled = benefits.items.some((b) => b.title);

  return (
    <div className="bm bm-page">
      <section className={`bm-hero bm-hero-service bm-violet${headlineLength < 50 ? " short" : ""}`} data-screen-label={hero.label}>
        <p className="bm-pill">{hero.label}</p>
        <h1>{unbroken(hero.titlePre)} <em>{hero.titleHighlight}</em>{hero.titlePost}</h1>
        <p className="bm-lead">{hero.sub}</p>
        <div className="bm-acts">
          <CtaLink className="bm-btn" href="/strategy-session" label="contact_cta" location="hero">{homepageData.closing.ctaText}</CtaLink>
        </div>
      </section>

      <section data-screen-label={`${breadcrumb} intro`}>
        <div className="bm-pitch bm-pitch-service">
          <Heading text={introHeading} />
          <div className="bm-lead">{intro.map((p) => <p key={p}>{withLinks(p)}</p>)}</div>
        </div>
      </section>

      <section className="bm-gets" data-screen-label={`${breadcrumb} benefits`}>
        <Heading text={benefits.heading} />
        <ul className={titled ? "titled" : undefined}>
          {benefits.items.map((b) => (
            <li key={b.body}>{b.title && <h3>{b.title}</h3>}<p>{b.body}</p></li>
          ))}
        </ul>
        {benefits.ctaText && (
          <div className="bm-acts">
            <CtaLink className="bm-btn" href={benefits.ctaHref} label="contact_cta" location="mid_page">{benefits.ctaText}</CtaLink>
          </div>
        )}
      </section>

      {ways && (
        <section className="bm-ways" data-screen-label={`${breadcrumb} options`}>
          <Heading text={ways.heading} />
          <ul>
            {ways.items.map((w) => <li key={w.title}><h3>{w.title}</h3><p>{w.body}</p></li>)}
          </ul>
        </section>
      )}

      {guarantee && (
        <section className="bm-vow bm-violet" data-screen-label="Guarantee">
          <p className="bm-pill">{guarantee.eyebrow}</p>
          <Heading text={guarantee.headline} />
          <p className="bm-lead">{guarantee.body}</p>
          <div className="bm-acts">
            <CtaLink className="bm-btn" href={guarantee.ctaHref} label="contact_cta" location="mid_page">{guarantee.ctaText}</CtaLink>
          </div>
        </section>
      )}

      <Questions heading={shared.questionsHeading} items={faq} />

      <section className="bm-posts bm-related" data-screen-label="Related services">
        <Heading text={shared.relatedHeading} />
        <ul>
          {relatedServices(slug).map((s) => (
            <li key={s.href}><Link href={s.href}><h3>{s.name}</h3><p>{s.body}</p><DiagonalArrow /></Link></li>
          ))}
        </ul>
      </section>

      <Closing />

      <JsonLd data={serviceSchema({ name: schemaName, description: meta.description, slug })} />
      <JsonLd data={breadcrumbSchema([{ name: "Home", url: site.url }, { name: breadcrumb, url: `${site.url}/${slug}` }])} />
      <JsonLd data={faqSchema(faq)} />
    </div>
  );
}
