import type { Metadata } from "next";
import Link from "next/link";
import Hero from "@/components/bm/Hero";

export const metadata: Metadata = {
  title: "Thanks, we'll be in touch",
  description: "We received your request and will be in touch within one business day.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/thank-you" },
};

export default function ThankYouPage() {
  return (
    <div className="bm bm-page">
      <Hero label="Thank you" titlePre="Got it!" titleHighlight="Thanks" titlePost="." sub="We'll be in touch shortly to organise your session.">
        <Link href="/" className="bm-btn">Back to home</Link>
      </Hero>
    </div>
  );
}
