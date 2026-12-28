import CtaLink from "@/components/CtaLink";
import homepageData from "@/content/homepage/homepage.json";
import Heading from "./Heading";

type Text = { headline: string; body?: string; ctaText: string };

/** The black closing invitation. Uses the homepage's text (edited in TinaCMS) unless given its own. */
export default function Closing({ text = homepageData.closing, href = "/strategy-session" }: { text?: Text; href?: string }) {
  const { headline, body, ctaText } = text;
  return (
    <section className="bm-close bm-black" data-screen-label="Final CTA">
      <Heading text={headline} />
      {body && <p className="bm-lead">{body}</p>}
      <div className="bm-acts">
        <CtaLink className="bm-btn" href={href} label="contact_cta" location="footer">{ctaText}</CtaLink>
      </div>
    </section>
  );
}
