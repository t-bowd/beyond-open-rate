export type PillOption = { value: string; label: string; full?: boolean };

export const platformOptions: PillOption[] = [
  { value: "klaviyo", label: "Klaviyo" },
  { value: "mailchimp", label: "Mailchimp" },
  { value: "shopify-email", label: "Shopify Email" },
  { value: "omnisend", label: "Omnisend" },
  { value: "hubspot", label: "HubSpot" },
  { value: "activecampaign", label: "ActiveCampaign" },
  { value: "other", label: "Something else" },
  { value: "none", label: "Nothing yet" },
];

export const NOT_SURE = "not-sure";

/** Values match the service page slugs, so /strategy-session?service=seo preselects one. */
export const serviceOptions: PillOption[] = [
  { value: "seo", label: "SEO" },
  { value: "organic-social", label: "Organic social" },
  { value: "paid-social", label: "Paid social" },
  { value: "landing-pages", label: "Landing pages" },
  { value: "email-lifecycle", label: "Email & automation" },
  { value: NOT_SURE, label: "Not sure yet" },
];

const plain = (...labels: string[]): PillOption[] => labels.map((label) => ({ value: label, label }));

/** One question per service, asked only for the services picked. `field` is the payload key. */
export const followUps = [
  { service: "seo", field: "seoExperience", question: "Have you done any SEO before?", options: plain("No", "A little", "Yes, it's ongoing") },
  { service: "organic-social", field: "postingFrequency", question: "How often do you post now?", options: plain("Rarely", "Monthly", "Weekly", "Most days") },
  { service: "paid-social", field: "adSpend", question: "What do you spend on ads each month?", options: plain("Nothing yet", "Under $2k", "$2k to $10k", "$10k to $50k", "Over $50k") },
  { service: "landing-pages", field: "trafficSource", question: "Where would the traffic come from?", options: plain("Ads", "Search", "Social", "Email", "Not sure") },
  { service: "email-lifecycle", field: "platform", question: "Which platform are you sending email from right now?", options: platformOptions },
];

export const budgetOptions: PillOption[] = [
  { value: "<2k", label: "Under $2k" },
  { value: "2k-5k", label: "$2k – $5k" },
  { value: "5k-10k", label: "$5k – $10k" },
  { value: "10k-20k", label: "$10k – $20k" },
  { value: "20k-50k", label: "$20k – $50k" },
  { value: "50k-100k", label: "$50k – $100k" },
  { value: "100k+", label: "$100k+" },
];

export const revenueOptions: PillOption[] = [
  { value: "<20k", label: "Under $20k" },
  { value: "20k-50k", label: "$20k – $50k" },
  { value: "50k-100k", label: "$50k – $100k" },
  { value: "100k-250k", label: "$100k – $250k" },
  { value: "250k-500k", label: "$250k – $500k" },
  { value: "500k-1m", label: "$500k – $1M" },
  { value: "1m+", label: "$1M+" },
];

export const timelineOptions: PillOption[] = [
  { value: "immediately", label: "Immediately" },
  { value: "2-weeks", label: "In the next 2 weeks" },
  { value: "2-4-weeks", label: "2–4 weeks" },
  { value: "4-6-weeks", label: "4–6 weeks" },
  { value: "6-weeks+", label: "6 weeks+" },
  { value: "exploring", label: "Just exploring for now", full: true },
];
