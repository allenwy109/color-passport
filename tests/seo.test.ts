import { schemas } from "./json-ld";
import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import sitemap from "../src/app/sitemap";
import Guide, {
  generateMetadata as guideMetadata,
} from "../src/app/[guide]/page";
import SeasonPage, {
  generateMetadata as seasonMetadata,
  generateStaticParams,
} from "../src/app/seasons/[season]/page";
import { seasonPages } from "../src/lib/season-pages";
import { outfitGuides } from "../src/lib/outfit-guides";
import { findSeason } from "../src/lib/color-seasons";
import { guides } from "../src/lib/guides";

const origin = "https://tonefolio.aiotfy.com";
const seasons = [
  "bright-spring",
  "true-spring",
  "light-spring",
  "light-summer",
  "true-summer",
  "soft-summer",
  "soft-autumn",
  "true-autumn",
  "deep-autumn",
  "deep-winter",
  "true-winter",
  "bright-winter",
];
const extras = [
  "soft-autumn-vs-soft-summer",
  "warm-autumn-vs-warm-spring",
  "interview-outfit-colors-by-season",
  "wedding-guest-colors-by-season",
];
it("lists exactly the home page, privacy, thirteen guides and twelve public palettes", () => {
  const paths = [
    "",
    "privacy",
    "color-analysis-selfie-photo-tips",
    "color-analysis-quiz-questions",
    "neutral-undertone-color-season",
    "color-analysis-sample-profile",
    "hair-dye-makeup-color-analysis-photo",
    ...guides.map((g) => g.slug),
    ...extras,
    ...seasons.map((s) => "seasons/" + s),
  ];
  expect(
    sitemap()
      .map((e) => e.url)
      .sort(),
  ).toEqual(paths.map((path) => origin + "/" + path).sort());
  expect(sitemap()).toHaveLength(29);
  expect(
    generateStaticParams()
      .map((p) => p.season)
      .sort(),
  ).toEqual([...seasons].sort());
});
it.each(seasons)("resolves %s to its season", (slug) => {
  const id = slug
    .replace(/^true-(spring|autumn)$/, "warm-$1")
    .replace(/^true-/, "cool-");
  expect(findSeason(id)).toBeDefined();
  expect(seasonPages.find((p) => p.slug === slug)?.season).toBe(findSeason(id));
});
it.each([...seasonPages, ...outfitGuides])(
  "renders clean copy and matching FAQs for $slug",
  async (page) => {
    const { slug, faq } = page;
    const params = Promise.resolve({ season: slug, guide: slug });
    const isSeason = "season" in page;
    const path = (isSeason ? "/seasons/" : "/") + slug;
    const meta = await (isSeason ? seasonMetadata : guideMetadata)({ params });
    expect(new URL(String(meta.alternates?.canonical), origin).href).toBe(
      origin + path,
    );
    expect(meta.openGraph?.images).toBeTruthy();
    expect(meta.twitter).toMatchObject({ card: "summary_large_image" });
    const html = renderToStaticMarkup(
      await (isSeason ? SeasonPage : Guide)({ params }),
    );
    expect(html + JSON.stringify(meta)).not.toMatch(
      /tri[a]l|[\u2013\u2014]|tonefolio\.com/i,
    );
    expect(faq.length).toBeGreaterThanOrEqual(3);
    const blocks = schemas(html);
    const schema = blocks.find((block) => block["@type"] === "FAQPage");
    const trail = blocks.find((block) => block["@type"] === "BreadcrumbList");
    expect(
      trail.itemListElement.map((item: { item: string }) => item.item),
    ).toEqual([origin + "/", origin + path]);
    expect(schema["@type"]).toBe("FAQPage");
    expect(schema.mainEntity).toEqual(
      faq.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    );
    for (const { question, answer } of faq)
      expect(html).toContain(
        '<div class="faq"><h3>' + question + "</h3><p>" + answer + "</p>",
      );
  },
);
