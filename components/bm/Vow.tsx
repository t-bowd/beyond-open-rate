import type { ReactNode } from "react";
import GuaranteeNote from "./GuaranteeNote";
import Heading from "./Heading";

type Props = { label: string; eyebrow?: string; heading: string; body: string; children: ReactNode };

/** Violet band with one message and one button. */
export default function Vow({ label, eyebrow, heading, body, children }: Props) {
  return (
    <section className="bm-vow bm-violet" data-screen-label={label}>
      {eyebrow && <p className="bm-pill">{eyebrow}</p>}
      <Heading text={heading} />
      <p className="bm-lead">{body}</p>
      <div className="bm-acts">{children}</div>
      {body.includes("*") && <GuaranteeNote />}
    </section>
  );
}
