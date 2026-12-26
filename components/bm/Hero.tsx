import type { ReactNode } from "react";

/** Stops hyphenated words such as "first-time" splitting across lines. */
function unbroken(text: string) {
  return text.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span className="bm-nobr" key={i}>{part}</span> : part));
}

type Props = {
  label: string;
  /** Small tag above the headline. */
  pill?: string;
  titlePre?: string;
  /** Shown in lime. */
  titleHighlight?: string;
  titlePost?: string;
  sub?: string;
  /** Shorter banner for legal pages. */
  slim?: boolean;
  /** Buttons. */
  children?: ReactNode;
};

/** The violet banner at the top of every page except the homepage. */
export default function Hero({ label, pill, titlePre = "", titleHighlight, titlePost = "", sub, slim, children }: Props) {
  const short = (titlePre + (titleHighlight ?? "") + titlePost).length < 50;
  return (
    <section className={`bm-hero bm-hero-service bm-violet${short ? " short" : ""}${slim ? " slim" : ""}`} data-screen-label={label}>
      {pill && <p className="bm-pill">{pill}</p>}
      <h1>
        {unbroken(titlePre)}
        {titleHighlight && <>{titlePre && " "}<em>{titleHighlight}</em></>}
        {titlePost}
      </h1>
      {sub && <p className="bm-lead">{sub}</p>}
      {children && <div className="bm-acts">{children}</div>}
    </section>
  );
}
