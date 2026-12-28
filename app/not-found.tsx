import type { Metadata } from "next";
import Link from "next/link";
import Hero from "@/components/bm/Hero";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="bm bm-page">
      <Hero label="Not found" titlePre="Page" titleHighlight="not found" titlePost="." sub="It may have moved, or the link may be wrong.">
        <Link className="bm-btn" href="/">Back to home</Link>
      </Hero>
    </div>
  );
}
