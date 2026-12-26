import type { Metadata } from "next";
import BlogListing from "@/components/BlogListing";
import Closing from "@/components/bm/Closing";
import Hero from "@/components/bm/Hero";
import { JsonLd, breadcrumbSchema } from "@/lib/jsonld";
import { getAllPosts } from "@/lib/blog";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Digital marketing strategy and advice",
  description:
    "Practical advice on SEO, organic social, paid ads, landing pages and email marketing for Australian businesses.",
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    url: `${site.url}/blog`,
    title: "Digital marketing strategy and advice",
    description:
      "Practical advice on SEO, organic social, paid ads, landing pages and email marketing for Australian businesses.",
  },
};

export default async function BlogIndexPage() {
  const posts = await getAllPosts();

  return (
    <div className="bm bm-page">
      <Hero
        label="Blog"
        pill="Blog"
        titlePre="Digital marketing"
        titleHighlight="strategy and advice"
        titlePost="."
        sub="Practical advice on SEO, social, paid ads, landing pages and email, and how to turn it into revenue."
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
