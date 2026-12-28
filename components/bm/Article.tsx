import type { ComponentPropsWithoutRef } from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";

const mdxOptions = {
  remarkPlugins: [remarkGfm],
  rehypePlugins: [
    rehypeSlug,
    [rehypeAutolinkHeadings, { behavior: "wrap", properties: { className: "anchor" } }],
  ],
};

/** Wide tables scroll inside their own box instead of widening the page. */
const components = {
  table: (props: ComponentPropsWithoutRef<"table">) => (
    <div className="bm-table" tabIndex={0} role="region" aria-label="Table"><table {...props} /></div>
  ),
};

/** Long-form markdown, used by blog posts and search pages. */
export default function Article({ source }: { source: string }) {
  return (
    <div className="bm-text bm-article">
      <MDXRemote source={source} options={{ mdxOptions: mdxOptions as never }} components={components} />
    </div>
  );
}
