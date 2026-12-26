import type { ReactNode } from "react";
import { unbroken } from "./RichText";

type Props = {
  label: string;
  /** Small tag above the headline. */
  pill?: string;
  titlePre?: string;
  /** Shown in lime. */
  titleHighlight?: string;
  titlePost?: string;
  /** A blank line starts a new paragraph. */
  sub?: string;
  /** Shorter banner for legal pages. */
  slim?: boolean;
  /** Buttons. */
  children?: ReactNode;
};

/** The violet banner at the top of every page except the homepage. */
export default function Hero({ label, pill, titlePre = "", titleHighlight, titlePost = "", sub, slim, children }: Props) {
  // Short headlines are set larger, unless one long word would overflow a phone
  const title = [titlePre, titleHighlight, titlePost].join(" ");
  const short = title.length < 52 && !/[^\s-]{13}/.test(title);
  return (
    <section className={`bm-hero bm-hero-service bm-violet${short ? " short" : ""}${slim ? " slim" : ""}`} data-screen-label={label}>
      {pill && <p className="bm-pill">{pill}</p>}
      <h1>
        {unbroken(titlePre)}
        {titleHighlight && <>{titlePre && " "}<em>{titleHighlight}</em></>}
        {titlePost}
      </h1>
      {sub?.split("\n\n").map((p) => <p className="bm-lead" key={p}>{p}</p>)}
      {children && <div className="bm-acts">{children}</div>}
    </section>
  );
}
