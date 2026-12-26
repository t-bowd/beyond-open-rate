import Link from "next/link";
import CtaLink from "@/components/CtaLink";
import homepageData from "@/content/homepage/homepage.json";
import shared from "@/content/settings/service-pages.json";
import { JsonLd, breadcrumbSchema, faqSchema, serviceSchema } from "@/lib/jsonld";
import { getServicePage, relatedServices, type ServiceSlug } from "@/lib/service-pages";
import { site } from "@/lib/site";
import Closing from "./Closing";
import Heading from "./Heading";
import Hero from "./Hero";
import { DiagonalArrow } from "./Icons";
import Questions from "./Questions";
import { withLinks } from "./RichText";
import Vow from "./Vow";

/** Every service page. Text comes from content/pages/services. */
export default function ServicePage({ slug }: { slug: ServiceSlug }) {
  const { content, schemaName, breadcrumb } = getServicePage(slug);
  const { meta, hero, introHeading, intro, benefits, ways, guarantee, faq } = content;
  // Opens the booking form with this service already picked
  const booking = `/strategy-session?service=${slug}`;
  const bookingHref = (href: string) => (href === "/strategy-session" ? booking : href);
  const titled = benefits.items.some((b) => b.title);

  return (
    <div className="bm bm-page">
      <Hero label={hero.label} pill={hero.label} titlePre={hero.titlePre} titleHighlight={hero.titleHighlight} titlePost={hero.titlePost} sub={hero.sub}>
        <CtaLink className="bm-btn" href={booking} label="contact_cta" location="hero">{homepageData.closing.ctaText}</CtaLink>
      </Hero>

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
            <CtaLink className="bm-btn" href={bookingHref(benefits.ctaHref)} label="contact_cta" location="mid_page">{benefits.ctaText}</CtaLink>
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
        <Vow label="Guarantee" eyebrow={guarantee.eyebrow} heading={guarantee.headline} body={guarantee.body}>
          <CtaLink className="bm-btn" href={bookingHref(guarantee.ctaHref)} label="contact_cta" location="mid_page">{guarantee.ctaText}</CtaLink>
        </Vow>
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

      <Closing href={booking} />

      <JsonLd data={serviceSchema({ name: schemaName, description: meta.description, slug })} />
      <JsonLd data={breadcrumbSchema([{ name: "Home", url: site.url }, { name: breadcrumb, url: `${site.url}/${slug}` }])} />
      <JsonLd data={faqSchema(faq)} />
    </div>
  );
}
