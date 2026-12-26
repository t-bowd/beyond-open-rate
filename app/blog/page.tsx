import type { Metadata } from "next";
import BlogListing from "@/components/BlogListing";
import Closing from "@/components/bm/Closing";
import Hero from "@/components/bm/Hero";
import { JsonLd, breadcrumbSchema } from "@/lib/jsonld";
import { getAllPosts } from "@/lib/blog";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Marketing strategy and advice",
  description:
    "Practical advice on SEO, social, email and automation, and the numbers that show what's growing revenue. Written for Australian businesses.",
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    url: `${site.url}/blog`,
    title: "Marketing strategy and advice",
    description:
      "Practical advice on SEO, social, email and automation, and the numbers that show what's growing revenue. Written for Australian businesses.",
  },
};

export default async function BlogIndexPage() {
  const posts = await getAllPosts();

  return (
    <div className="bm bm-page">
      <Hero
        label="Blog"
        pill="Blog"
        titlePre="Marketing"
        titleHighlight="strategy and advice"
        titlePost="."
        sub="Practical advice on SEO, social, email and automation, and the numbers that show what's growing revenue."
      />

      <BlogListing
        posts={posts.map((p) => ({
          slug: p.slug,
          title: p.title,
          description: p.description,
          publishedAt: p.publishedAt,
          tags: p.tags,
        }))}
      />

      <Closing />

      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: site.url },
          { name: "Blog", url: `${site.url}/blog` },
        ])}
      />
    </div>
  );
}
