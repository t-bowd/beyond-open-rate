import type { Metadata } from "next";
import StrategySession from "@/components/quiz/StrategySession";
import { shareTags } from "@/lib/share";

const title = "Free strategy session for all your marketing";
const description =
  "Book a free strategy session, 30 minutes with no obligation. Tell us about your business and we'll map out what to do first across SEO, social, landing pages and email.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/strategy-session" },
  ...shareTags({ title, description, path: "/strategy-session" }),
};

export default function StrategySessionPage() {
  return (
    <div className="bm bm-page">
      <section className="bm-quiz bm-quiz-page" data-screen-label="Strategy session">
        <StrategySession />
      </section>
    </div>
  );
}
