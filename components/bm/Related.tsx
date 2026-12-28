import Link from "next/link";
import { getRelated } from "@/lib/related";
import Heading from "./Heading";

/** Links at the end of a blog post. */
export default async function Related({ slug }: { slug: string }) {
  const related = await getRelated(slug);
  if (!related) return null;
  const { service, posts } = related;

  return (
    <section className="bm-links" data-screen-label="Related">
      <Heading text="Related" />
      <p className="bm-related-service">How we can help: <Link href={service.href}>{service.label}</Link></p>
      <ul>{posts.map((p) => <li key={p.slug}><Link href={`/blog/${p.slug}`}>{p.title}</Link></li>)}</ul>
    </section>
  );
}
