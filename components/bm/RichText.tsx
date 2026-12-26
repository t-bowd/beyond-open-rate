import type { ReactNode } from "react";
import Link from "next/link";

/** Turns [text](url) into a link, for text edited in TinaCMS. */
export function withLinks(text: string): ReactNode[] {
  return text.split(/(\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    return link ? <Link href={link[2]} key={i}>{link[1]}</Link> : part;
  });
}

/** Stops hyphenated words such as "first-time" splitting across lines. */
export function unbroken(text: string) {
  return text.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span className="bm-nobr" key={i}>{part}</span> : part));
}
