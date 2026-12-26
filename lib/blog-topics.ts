/** The blog's filter buttons, one per service, in the order they show. */
export const TOPICS = ["SEO", "Social", "Paid ads", "Landing pages", "Email"] as const;

export type Topic = (typeof TOPICS)[number];

const TOPIC_FOR_TAG: Record<string, Topic> = {
  seo: "SEO",
  "local seo": "SEO",
  search: "SEO",
  social: "Social",
  "organic social": "Social",
  "paid social": "Paid ads",
  "paid ads": "Paid ads",
  "landing pages": "Landing pages",
};

/** Works out which services a post belongs to from its tags. Anything else is about email. */
export function topicsFor(tags: string[] = []): Topic[] {
  const found = new Set(tags.map((t) => TOPIC_FOR_TAG[t.trim().toLowerCase()]).filter(Boolean));
  if (found.size === 0 || tags.some((t) => /^email/i.test(t.trim()))) found.add("Email");
  return TOPICS.filter((t) => found.has(t));
}
