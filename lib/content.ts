export type ProcessStep = { num: string; title: string; description: string };

export const processSteps: ProcessStep[] = [
  {
    num: "STEP 01",
    title: "Audit",
    description:
      "We tear down your current setup, flows, deliverability, segmentation, and map the gaps costing you money.",
  },
  {
    num: "STEP 02",
    title: "Build",
    description:
      "We stand up the core automations and a campaign calendar, write the copy, and design every template.",
  },
  {
    num: "STEP 03",
    title: "Scale",
    description:
      "We test, segment, and optimise month over month, reporting on revenue, not just opens and clicks.",
  },
];

export type Faq = { q: string; a: string };

import faqData from "../content/settings/faqs.json";
export const faqs: Faq[] = faqData.items;
