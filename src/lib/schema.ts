import { HOME_HOWTO } from "./geo-content";
import type { FAQ } from "./season-pages";

const context = "https://schema.org";
export function softwareApplicationSchema(siteUrl: string) {
  return {
    "@context": context,
    "@type": "SoftwareApplication",
    name: "Tonefolio",
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Web Browser",
    url: new URL("/", siteUrl).href,
    description: HOME_HOWTO.description,
    publisher: { "@type": "Organization", name: "Aiotfy" },
  };
}
export type Step = { name: string; text: string };
export function howToSchema(name: string, description: string, steps: Step[]) {
  return {
    "@context": context,
    "@type": "HowTo",
    name,
    description,
    step: steps.map((step) => ({ "@type": "HowToStep", ...step })),
  };
}
export function faqPageSchema(faqs: FAQ[]) {
  return {
    "@context": context,
    "@type": "FAQPage",
    mainEntity: faqs.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}
export function breadcrumbSchema(
  siteUrl: string,
  items: { name: string; path: string }[],
) {
  return {
    "@context": context,
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ name, path }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: new URL(path.replace(/\/+$/, "") || "/", siteUrl).href,
    })),
  };
}
