import type { Metadata } from "next";
import BlogListing from "@/components/BlogListing";
import Closing from "@/components/bm/Closing";
import Hero from "@/components/bm/Hero";
import { JsonLd, breadcrumbSchema } from "@/lib/jsonld";
import { getAllPosts } from "@/lib/blog";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Email marketing strategy and advice",
  description:
    "Practical thinking on lifecycle automation, deliverability, segmentation, and the metrics that drive email revenue, for Australian businesses.",
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    url: `${site.url}/blog`,
    title: "Email marketing strategy and advice",
    description:
      "Practical thinking on lifecycle automation, deliverability, segmentation, and the metrics that drive email revenue, for Australian businesses.",
  },
};

export default async function BlogIndexPage() {
  const posts = await getAllPosts();

  return (
    <div className="bm bm-page">
      <Hero
        label="Blog"
        pill="Blog"
        titlePre="Email marketing"
        titleHighlight="strategy and advice"
        titlePost="."
        sub="Thinking on lifecycle, automation, deliverability, and the metrics that actually move revenue."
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
