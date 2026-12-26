import type { Metadata } from "next";
import BlogListing from "@/components/BlogListing";
import Closing from "@/components/bm/Closing";
import Hero from "@/components/bm/Hero";
import { JsonLd, breadcrumbSchema } from "@/lib/jsonld";
import { getAllPosts } from "@/lib/blog";
import { topicsFor } from "@/lib/blog-topics";
import { site } from "@/lib/site";

const title = "Digital marketing strategy and advice";
const description =
  "Practical advice on SEO, organic social, paid ads, landing pages and email marketing for Australian businesses.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog" },
  openGraph: { type: "website", url: `${site.url}/blog`, title: `${title} | ${site.name}`, description },
  twitter: { card: "summary_large_image", title, description },
};

export default async function BlogIndexPage() {
  const posts = await getAllPosts();

  return (
    <div className="bm bm-page">
      <Hero
        label="Blog"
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
          topics: topicsFor(p.tags),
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
