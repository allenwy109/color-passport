import { schemas } from "./json-ld";
import { expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { guides } from "../src/lib/guides";
import { BRAND, CONTACT, PRIVACY } from "../src/lib/brand";
import Guide from "../src/app/[guide]/page";
it("checks source copy, branding and footer", () => {
  expect(BRAND).toBe("Tonefolio · Color Passport");
  expect(CONTACT).toBe("tonefolio@aiotfy.com");
  expect(PRIVACY).toBe("Photo processed in memory & deleted immediately");
  expect(guides).toHaveLength(6);
  expect(readFileSync("src/app/layout.tsx", "utf8")).toContain("mailto:");
  for (const file of readdirSync("src", {
    recursive: true,
    encoding: "utf8",
  })) {
    if (/\.(tsx?|css)$/.test(file))
      expect(readFileSync("src/" + file, "utf8")).not.toMatch(
        /tri[a]l|[\u2013\u2014]|tonefolio\.com|aiotfy\.com\/contact/i,
      );
  }
});
it.each(guides)("matches visible FAQ text on $slug", async (g) => {
  const html = renderToStaticMarkup(
    await Guide({ params: Promise.resolve({ guide: g.slug }) }),
  );
  const blocks = schemas(html);
  const schema = blocks.find((block) => block["@type"] === "FAQPage");
  const trail = blocks.find((block) => block["@type"] === "BreadcrumbList");
  expect(
    trail.itemListElement.map((item: { item: string }) => item.item),
  ).toEqual([
    "https://tonefolio.aiotfy.com/",
    "https://tonefolio.aiotfy.com/" + g.slug,
  ]);
  expect(schema["@type"]).toBe("FAQPage");
  const visible = [
    ...html.matchAll(/<div class="faq"><h3>(.*?)<\/h3><p>(.*?)<\/p>/g),
  ].map(([, question, answer]) => ({ question, answer }));
  expect(visible).toHaveLength(4);
  expect(visible).toEqual(g.faq);
  expect(
    schema.mainEntity.map((q: any) => ({
      question: q.name,
      answer: q.acceptedAnswer.text,
    })),
  ).toEqual(visible);
});
