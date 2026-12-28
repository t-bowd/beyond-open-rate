import related from "@/content/settings/related-posts.json";
import { getAllPosts, type Post } from "./blog";
import { getAllSeoPages } from "./seo-pages";
import { serviceSlugs } from "./service-pages";

type Links = { service: string; posts: string[] };

const labels: Record<string, string> = related.services;
const links: Record<string, Links> = related.posts;

/** Stops the build if any link in related-posts.json goes to a page that isn't there. */
function check(posts: Post[], pages: Set<string>) {
  const slugs = new Set(posts.map((p) => p.slug));
  const broken = Object.entries(links).flatMap(([slug, l]) => [
    ...[slug, ...l.posts].filter((s) => !slugs.has(s)).map((s) => `${slug}: no post "${s}"`),
    ...(pages.has(l.service) && labels[l.service] ? [] : [`${slug}: no page or label for "${l.service}"`]),
    ...(l.posts.includes(slug) ? [`${slug}: links to itself`] : []),
  ]);
  if (broken.length) throw new Error(`content/settings/related-posts.json has broken links:\n${broken.join("\n")}`);
}

/** The service page and posts to show after a post. Posts not in the file show none. */
export async function getRelated(slug: string) {
  const [posts, seoPages] = await Promise.all([getAllPosts(), getAllSeoPages()]);
  check(posts, new Set([...serviceSlugs, ...seoPages.map((p) => p.slug)].map((s) => `/${s}`)));

  const own = links[slug];
  if (!own) return null;
  return {
    service: { href: own.service, label: labels[own.service] },
    posts: own.posts.map((s) => posts.find((p) => p.slug === s)!),
  };
}
