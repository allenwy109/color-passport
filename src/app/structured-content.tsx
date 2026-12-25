import { SITE } from "@/lib/brand";
import { breadcrumbSchema, type Step } from "@/lib/schema";
import type { FAQ } from "@/lib/season-pages";

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
export function Breadcrumb({ title, path }: { title: string; path: string }) {
  return (
    <JsonLd
      data={breadcrumbSchema(SITE, [
        { name: "Home", path: "/" },
        { name: title, path },
      ])}
    />
  );
}
export function Questions({ faq }: { faq: FAQ[] }) {
  return (
    <section id="faq">
      <h2>Frequently Asked Questions</h2>
      {faq.map(({ question, answer }) => (
        <div className="faq" key={question}>
          <h3>{question}</h3>
          <p>{answer}</p>
        </div>
      ))}
    </section>
  );
}
export function Instructions({
  name,
  description,
  steps,
  home = false,
}: {
  name: string;
  description: string;
  steps: Step[];
  home?: boolean;
}) {
  return (
    <section id="how-it-works">
      <h2>{home ? "How Tonefolio Works" : "Daylight checklist"}</h2>
      {home && <h3>{name}</h3>}
      <p>{description}</p>
      <ol>
        {steps.map((step) => (
          <li key={step.name}>
            <h3>{step.name}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
