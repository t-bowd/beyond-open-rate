import type { CSSProperties } from "react";
import Link from "next/link";
import homepageData from "@/content/homepage/homepage.json";
import Heading from "./Heading";
import { DiagonalArrow } from "./Icons";

/** The five channels as stairs. Its text is edited on the homepage in TinaCMS. */
export default function Channels() {
  const { services } = homepageData;
  return (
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
  );
}
