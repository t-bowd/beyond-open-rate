"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { unbroken } from "@/components/bm/RichText";
import { formatDate } from "@/lib/format";

type ListPost = {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  tags?: string[];
};

/** Topics with fewer posts than this don't get their own filter button. */
const MIN_POSTS = 3;

export default function BlogListing({ posts }: { posts: ListPost[] }) {
  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    posts.forEach((p) => p.tags?.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
    return Array.from(counts).filter(([, n]) => n >= MIN_POSTS).map(([t]) => t).sort();
  }, [posts]);

  const [active, setActive] = useState<string | null>(null);
  const filtered = active ? posts.filter((p) => p.tags?.includes(active)) : posts;

  return (
    <section className="bm-blog" data-screen-label="Posts">
      <div className="bm-filters" role="group" aria-label="Filter posts by topic">
        {[null, ...tags].map((t) => (
          <button key={t ?? "all"} type="button" aria-pressed={active === t} onClick={() => setActive(t)}>
            {t ?? "All"}
          </button>
        ))}
      </div>
      <ul>
        {filtered.map((p) => (
          <li key={p.slug}>
            <Link href={`/blog/${p.slug}`}>
              <h2>{unbroken(p.title)}</h2>
              <p>{p.description}</p>
              <p className="bm-post-meta"><time dateTime={p.publishedAt}>{formatDate(p.publishedAt)}</time></p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
