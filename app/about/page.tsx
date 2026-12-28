import type { Metadata } from "next";
import Closing from "@/components/bm/Closing";
import CroppedPhoto from "@/components/bm/CroppedPhoto";
import Heading from "@/components/bm/Heading";
import Hero from "@/components/bm/Hero";
import { withLinks } from "@/components/bm/RichText";
import { JsonLd, TEAM, breadcrumbSchema, personSchema } from "@/lib/jsonld";
import { site } from "@/lib/site";
import homepageData from "@/content/homepage/homepage.json";
import pageData from "@/content/pages/about.json";
import { shareTags } from "@/lib/share";

export const metadata: Metadata = {
  title: pageData.meta.title,
  description: pageData.meta.description,
  alternates: { canonical: "/about" },
  ...shareTags({ ...pageData.meta, path: "/about" }),
};

// The names, photos and bios are the homepage ones, so the two pages always match
const { people } = homepageData;
const { hero, introHeading, intro, philosophy, workWith, wontDo } = pageData;

export default function AboutPage() {
  return (
    <div className="bm bm-page">
      <Hero label="About" {...hero} />

      <section data-screen-label="About intro">
        <div className="bm-pitch bm-pitch-service">
          <Heading text={introHeading} />
          <div className="bm-lead">{intro.map((p) => <p key={p}>{withLinks(p)}</p>)}</div>
        </div>
      </section>

      <section className="bm-who bm-who-long" data-screen-label="People">
        <Heading text={people.headline} />
        <div className="bm-duo">
          {([["tim", people.tim, TEAM.Tim], ["tara", people.tara, TEAM.Tara]] as const).map(([id, p, { jobTitle }]) => (
            <figure key={id}>
              <div className="bm-photo">
                <CroppedPhoto person={id} alt={p.photoAlt} vw={[90, 44]} />
              </div>
              <figcaption><span className="bm-pill">{jobTitle}</span><h3>{p.name}</h3><p>{p.bio}</p></figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="bm-violet" data-screen-label="Philosophy">
        <div className="bm-pitch bm-pitch-service">
          <Heading text={philosophy.heading} />
          <div className="bm-lead">{philosophy.paragraphs.map((p) => <p key={p}>{p}</p>)}</div>
        </div>
      </section>

      <section className="bm-pair" data-screen-label="Who we work with">
        {[workWith, wontDo].map((col) => (
          <div key={col.heading}>
            <Heading text={col.heading} />
            {col.paragraphs.map((p) => <p key={p}>{p}</p>)}
          </div>
        ))}
      </section>

      <Closing />

      <JsonLd data={breadcrumbSchema([{ name: "Home", url: site.url }, { name: "About", url: `${site.url}/about` }])} />
      <JsonLd data={personSchema({ name: "Tim", ...TEAM.Tim })} />
      <JsonLd data={personSchema({ name: "Tara", ...TEAM.Tara })} />
    </div>
  );
}
