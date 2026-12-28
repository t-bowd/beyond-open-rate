import type { Metadata } from "next";
import { site } from "./site";

/** app/opengraph-image.png. Pages that set their own openGraph lose it unless it's listed. */
export const shareImage = {
  url: `${site.url}/opengraph-image.png`,
  width: 1200,
  height: 630,
  alt: "Digital Marketing without the bulls**t. Beyond Marketing.",
};

type Share = { title: string; description?: string; path: string };
type ArticleFields = { publishedTime: string; modifiedTime: string; authors?: string[]; tags?: string[] };

/** What a page shows when its link is shared. Without this a page shows the homepage's title and text. */
export function shareTags({ title, description, path }: Share, article?: ArticleFields): Pick<Metadata, "openGraph" | "twitter"> {
  const common = {
    url: `${site.url}${path}`,
    siteName: site.name,
    locale: site.locale,
    title,
    description,
    images: [shareImage],
  };
  return {
    openGraph: article ? { type: "article", ...common, ...article } : { type: "website", ...common },
    twitter: { card: "summary_large_image", title: { absolute: title }, description, images: [shareImage] },
  };
}
