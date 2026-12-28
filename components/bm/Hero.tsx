import type { ReactNode } from "react";
import DisplayText, { spokenText } from "./DisplayText";
import { unbroken } from "./RichText";

type Props = {
  label: string;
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
export default function Hero({ label, titlePre = "", titleHighlight, titlePost = "", sub, slim, children }: Props) {
  // Short headlines are set larger, unless one long word would overflow a phone
  const title = [titlePre, titleHighlight, titlePost].join(" ");
  const short = title.length < 52 && !/[^\s-]{13}/.test(title);
  return (
    <section className={`bm-hero bm-hero-service bm-violet${short ? " short" : ""}${slim ? " slim" : ""}`} data-screen-label={label}>
      <h1 aria-label={spokenText(title.trim())}>
        {titlePre.includes("*") ? <DisplayText text={titlePre} /> : unbroken(titlePre)}
        {titleHighlight && <>{titlePre && " "}<em>{titleHighlight}</em></>}
        {titlePost}
      </h1>
      {sub?.split("\n\n").map((p) => <p className="bm-lead" key={p}>{p}</p>)}
      {children && <div className="bm-acts">{children}</div>}
    </section>
  );
}
