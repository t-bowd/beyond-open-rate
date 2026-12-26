"use client";

import { useState } from "react";
import Link from "next/link";
import { unbroken } from "@/components/bm/RichText";
import { TOPICS, type Topic } from "@/lib/blog-topics";
import { formatDate } from "@/lib/format";

type ListPost = {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  topics: Topic[];
};

export default function BlogListing({ posts }: { posts: ListPost[] }) {
  // A service with no posts yet doesn't get a button
  const topics = TOPICS.filter((t) => posts.some((p) => p.topics.includes(t)));

  const [active, setActive] = useState<Topic | null>(null);
  const filtered = active ? posts.filter((p) => p.topics.includes(active)) : posts;

  return (
    <section className="bm-blog" data-screen-label="Posts">
      <div className="bm-filters" role="group" aria-label="Filter posts by service">
        {[null, ...topics].map((t) => (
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
