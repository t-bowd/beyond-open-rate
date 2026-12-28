import type { Metadata } from "next";
import EmailAudit from "@/components/quiz/EmailAudit";
import Hero from "@/components/bm/Hero";
import Questions from "@/components/bm/Questions";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/lib/jsonld";
import { site } from "@/lib/site";
import { shareTags } from "@/lib/share";

const title = "Free email marketing audit, score your program in 3 minutes";
const description =
  "Free email audit for Australian businesses. Ten questions on your automations, deliverability, and segmentation, with an instant scored breakdown.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tools/email-audit" },
  ...shareTags({ title, description, path: "/tools/email-audit" }),
};

const faqs = [
  {
    q: "What does the audit cover?",
    a: "Ten questions designed to expose the gaps most businesses don't know they have. Automations, segmentation, deliverability, revenue tracking. You'll get a score out of 75 and a prioritised list of what needs attention.",
  },
  {
    q: "How long does it take?",
    a: "Three minutes. Ten questions. Know where you stand.",
  },
  {
    q: "Why do you need my email?",
    a: "That's where we send your results. A scored breakdown and your priority fixes, so you know what to do first.",
  },
  {
    q: "Who is this for?",
    a: "Are you a business? Do you send emails? If you answered yes to both, this is for you. Especially if you're not sure whether your email setup is working as hard as it should be.",
  },
];

export default function EmailAuditPage() {
  const howTo = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "Audit your email marketing program",
    description:
      "A ten-question self-assessment that scores your email program and returns a tailored set of next moves.",
    totalTime: "PT3M",
    step: [
      { "@type": "HowToStep", position: 1, name: "Answer ten questions on your current setup, platform, and flows" },
      { "@type": "HowToStep", position: 2, name: "Enter your email to receive your scored results" },
      { "@type": "HowToStep", position: 3, name: "Get a personalised list of next-move recommendations" },
    ],
  };

  return (
    <div className="bm bm-page">
      <Hero
        label="Email audit"
        titlePre="Revenue killing email marketing"
        titleHighlight="secrets exposed"
        sub="What marketing agencies won't tell you... and it's slowly killing your revenue. Unlock instant expert recommendations with this free audit. Answer 10 quick questions."
      />

      <section className="bm-quiz" data-screen-label="Audit quiz">
        <EmailAudit />
      </section>

      <Questions heading="How it works" items={faqs} />

      <JsonLd data={howTo} />
      <JsonLd data={faqSchema(faqs)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: site.url },
          { name: "Tools", url: `${site.url}/tools` },
          { name: "Email audit", url: `${site.url}/tools/email-audit` },
        ])}
      />
    </div>
  );
}
