import CtaLink from "@/components/CtaLink";
import homepageData from "@/content/homepage/homepage.json";
import Heading from "./Heading";

/** The black closing invitation. Its text is edited on the homepage in TinaCMS. */
export default function Closing() {
  const { closing } = homepageData;
  return (
    <section className="bm-close bm-black" data-screen-label="Final CTA">
      <Heading text={closing.headline} />
      <p className="bm-lead">{closing.body}</p>
      <div className="bm-acts">
        <CtaLink className="bm-btn" href="/strategy-session" label="contact_cta" location="footer">{closing.ctaText}</CtaLink>
      </div>
    </section>
  );
}
