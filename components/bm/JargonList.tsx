"use client";

import { useEffect, useRef } from "react";

/** Agency phrases with their translations. Each phrase is struck out as it scrolls into view. */
export default function JargonList({ items }: { items: { phrase: string; meaning: string }[] }) {
  const ref = useRef<HTMLDListElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rows = Array.from(ref.current?.children ?? []);
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.remove("wait");
        seen.unobserve(e.target);
      }),
      { rootMargin: "0px 0px -28% 0px" },
    );
    rows.forEach((row) => { row.classList.add("wait"); seen.observe(row); });
    return () => {
      seen.disconnect();
      rows.forEach((row) => row.classList.remove("wait"));
    };
  }, []);

  return (
    <dl ref={ref}>
      {items.map((t) => (
        <div key={t.phrase}><dt><span>{t.phrase}</span></dt><dd>{t.meaning}</dd></div>
      ))}
    </dl>
  );
}
