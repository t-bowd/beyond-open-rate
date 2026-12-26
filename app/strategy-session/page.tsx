import type { Metadata } from "next";
import { Suspense } from "react";
import StrategySession from "@/components/quiz/StrategySession";

export const metadata: Metadata = {
  title: "Free strategy session for all your marketing",
  description:
    "Book a free strategy session, 30 minutes with no obligation. Tell us about your business and we'll map out what to fix first across SEO, social, landing pages and email.",
  alternates: { canonical: "/strategy-session" },
};

export default function StrategySessionPage() {
  return (
    <div className="bm bm-page">
      <section className="bm-quiz bm-quiz-page" data-screen-label="Strategy session">
        <Suspense fallback={null}>
          <StrategySession />
        </Suspense>
      </section>
    </div>
  );
}
