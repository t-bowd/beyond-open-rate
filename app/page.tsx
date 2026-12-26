import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import CtaLink from "@/components/CtaLink";
import CroppedPhoto from "@/components/bm/CroppedPhoto";
import DisplayText, { spokenText } from "@/components/bm/DisplayText";
import { DiagonalArrow } from "@/components/bm/Icons";
import JargonList from "@/components/bm/JargonList";
import { JsonLd, faqSchema } from "@/lib/jsonld";
import homepageData from "@/content/homepage/homepage.json";

const { hero, problem, services, translated, howWeWork, promises, people, questions, articles, closing } = homepageData;

export const metadata: Metadata = {
  title: "Beyond Marketing — Full-funnel digital marketing agency, Australia",
  description:
    "Most businesses pour budget into ads and never fix what happens after the click. We oversee the whole funnel — email, paid social, SEO, landing pages — so the traffic you earn turns into revenue.",
  alternates: { canonical: "https://www.beyondmarketing.com.au/" },
};

function Heading({ text }: { text: string }) {
  return <h2 aria-label={spokenText(text)}><DisplayText text={text} /></h2>;
}

export default function Page() {
  const headline = [hero.line1Start, hero.line1End, hero.line2Start, hero.line2End].join(" ");
  return (
    <div className="bm bm-page">
      <section className="bm-hero bm-violet" data-screen-label="Hero">
        <h1 aria-label={headline}>
          <span>
            <span className="m">
              {hero.line1Start}{" "}
              <span className="bm-slot">
                <CroppedPhoto person="tim" crop="wide" alt="" vw={[22, 15]} priority />
                <CroppedPhoto person="tara" crop="wide" alt="" vw={[22, 15]} priority />
              </span>
            </span>{" "}
            <span className="m">{hero.line1End}</span>
          </span>{" "}
          <span>
            <span className="m">{hero.line2Start}</span>{" "}
            <span className="m"><DisplayText text={hero.line2End} /></span>
          </span>
        </h1>
        <p className="bm-lead">{hero.subheadline}</p>
        <div className="bm-acts">
          <CtaLink className="bm-btn" href="/strategy-session" label="contact_cta" location="hero">{hero.ctaText}</CtaLink>
          <a className="bm-under" href="#services">{hero.secondaryText}</a>
        </div>
      </section>

      <section data-screen-label="Problem agitation">
        <div className="bm-pitch">
          <Heading text={problem.headline} />
          <div className="bm-lead">{problem.paragraphs.map((p) => <p key={p}>{p}</p>)}</div>
        </div>
      </section>

      <section className="bm-serv" id="services" data-screen-label="Services">
        <Heading text={services.headline} />
        <ul className="bm-stairs">
          {services.items.map((s, i) => (
            <li key={s.href}>
              <Link href={s.href} style={{ "--i": i } as CSSProperties}>
                <h3><span>{s.lead}</span> {s.name}</h3>
                <p>{s.body}</p>
                <DiagonalArrow />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bm-trans bm-black" data-screen-label="Agency talk translated">
        <Heading text={translated.headline} />
        <JargonList items={translated.items} />
      </section>

      <section className="bm-steps" id="work" data-screen-label="How we work">
        <Heading text={howWeWork.headline} />
        <ol>
          {howWeWork.steps.map((s, i) => (
            <li key={s.label}><b aria-hidden="true">{i + 1}</b><h3>{s.label}</h3><p>{s.body}</p></li>
          ))}
        </ol>
      </section>

      <section className="bm-prom bm-violet" data-screen-label="Promises">
        <Heading text={promises.headline} />
        <ul>
          {promises.items.map((p) => (
            <li key={p.title}><span className="bm-pill">{p.tag}</span><h3>{p.title}</h3><p>{p.body}</p></li>
          ))}
        </ul>
      </section>

      <section className="bm-who" id="people" data-screen-label="People">
        <Heading text={people.headline} />
        <p className="bm-lead">{people.intro}</p>
        <div className="bm-duo">
          {([["tim", people.tim], ["tara", people.tara]] as const).map(([id, p]) => (
            <figure key={id}>
              <div className="bm-photo"><CroppedPhoto person={id} crop="portrait" alt={p.photoAlt} vw={[48, 28]} /></div>
              <figcaption><span className="bm-pill">{p.role}</span><h3>{p.name}</h3><p>{p.bio}</p></figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section id="questions" data-screen-label="FAQ">
        <div className="bm-faq">
          <Heading text={questions.headline} />
          <div>
            {questions.items.map((f, i) => (
              <details key={f.q} open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>
            ))}
          </div>
        </div>
      </section>

      <section className="bm-posts" id="articles" data-screen-label="Articles">
        <Heading text={articles.headline} />
        <ul>
          {articles.items.map((a) => (
            <li key={a.slug}>
              <Link href={`/blog/${a.slug}`}>
                <span className="bm-pill">{a.tag}</span><h3>{a.title}</h3><p>{a.body}</p>
                <DiagonalArrow />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bm-close bm-black" data-screen-label="Final CTA">
        <Heading text={closing.headline} />
        <p className="bm-lead">{closing.body}</p>
        <div className="bm-acts">
          <CtaLink className="bm-btn" href="/strategy-session" label="contact_cta" location="footer">{closing.ctaText}</CtaLink>
          <CtaLink className="bm-under" href="/tools/email-audit" label="audit_cta" location="footer">{closing.secondaryText}</CtaLink>
        </div>
      </section>

      <JsonLd data={faqSchema(questions.items)} />
    </div>
  );
}
