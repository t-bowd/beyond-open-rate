import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Article from "@/components/bm/Article";
import Closing from "@/components/bm/Closing";
import Questions from "@/components/bm/Questions";
import Related from "@/components/bm/Related";
import { unbroken } from "@/components/bm/RichText";
import {
  JsonLd,
  articleSchema,
  breadcrumbSchema,
  faqSchema,
} from "@/lib/jsonld";
import { getAllPosts, getPostBySlug } from "@/lib/blog";
import { formatDate } from "@/lib/format";
import { shareTags } from "@/lib/share";
import { site } from "@/lib/site";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};
  const url = `${site.url}/blog/${post.slug}`;
  return {
    title: { absolute: post.searchTitle ?? post.title },
    description: post.description,
    alternates: { canonical: url },
    ...shareTags(
      { title: post.title, description: post.description, path: `/blog/${post.slug}` },
      {
        publishedTime: post.publishedAt,
        modifiedTime: post.updatedAt ?? post.publishedAt,
        authors: post.author ? [post.author] : undefined,
        tags: post.tags,
      },
    ),
  };
}

export default async function PostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const url = `${site.url}/blog/${post.slug}`;

  return (
    <div className="bm bm-page">
      <article data-screen-label="Post">
        <header className="bm-hero bm-hero-service bm-violet slim bm-post-top">
          <p><Link href="/blog">← Back to blog</Link></p>
          <h1>{unbroken(post.title)}</h1>
          <p className="bm-post-meta">
            <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
            {post.author && <span> · {post.author}</span>}
          </p>
        </header>
        <Article source={post.content} />
      </article>

      {post.faq && post.faq.length > 0 && <Questions heading="Frequently asked" items={post.faq} />}

      <Related slug={slug} />

      <Closing />

      <JsonLd
        data={articleSchema({
          title: post.title,
          description: post.description,
          url,
          publishedAt: post.publishedAt,
          updatedAt: post.updatedAt,
          author: post.author,
        })}
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: site.url },
          { name: "Blog", url: `${site.url}/blog` },
          { name: post.title, url },
        ])}
      />
      {post.faq && post.faq.length > 0 && <JsonLd data={faqSchema(post.faq)} />}
    </div>
  );
}
