import { readFileSync } from "node:fs";
import { renderToStaticMarkup as render } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import Home from "../src/app/page";
import Privacy, { metadata } from "../src/app/privacy/page";
import Guide, {
  generateMetadata,
  generateStaticParams,
} from "../src/app/[guide]/page";
import Layout from "../src/app/layout";
import sitemap from "../src/app/sitemap";
import { GEO_GUIDES, HOME_FAQS, HOME_HOWTO } from "../src/lib/geo-content";
import { copyTextWithFallback } from "../src/lib/share";
import { schemas } from "./json-ld";

vi.mock("next/font/google", () => ({
  DM_Sans: () => ({ variable: "sans" }),
  DM_Mono: () => ({ variable: "mono" }),
}));
afterEach(() => vi.unstubAllGlobals());

const root = "https://tonefolio.aiotfy.com/";
const contact = "tonefolio@aiotfy.com";
const forbidden =
  /0 bytes\s+uploaded|never\s+uploaded|never leaves\s+your browser|100%\s+browser-local|[!\u2013\u2014]|\.vercel\.app|\.pages\.dev/i;
function disclosures(text: string) {
  expect(text).not.toMatch(forbidden);
  for (const term of [
    "Photo processed in memory & deleted immediately",
    "/api/analyze",
    "Cache-Control: no-store",
    "OpenAI",
    "PostHog",
    "localStorage+cookie",
    "person_profiles",
    "capture_pageview",
    "https://us.i.posthog.com",
    "Stripe Checkout",
    "5-page PDF",
    contact,
  ])
    expect(text).toContain(term);
}
function breadcrumb(html: string, title: string, slug: string) {
  expect(
    schemas(html).find((s) => s["@type"] === "BreadcrumbList").itemListElement,
  ).toEqual([
    { "@type": "ListItem", position: 1, name: "Home", item: root },
    { "@type": "ListItem", position: 2, name: title, item: root + slug },
  ]);
}
function checkContent(
  html: string,
  how: typeof HOME_HOWTO,
  faq: typeof HOME_FAQS,
) {
  expect(html).not.toMatch(forbidden);
  const blocks = schemas(html);
  expect(blocks).toHaveLength(how === HOME_HOWTO ? 4 : 3);
  const visible = html
    .replace(/<script[^>]*>.*?<\/script>/gs, "")
    .replaceAll("&amp;", "&");
  expect(visible).toContain(how.name);
  expect(visible).toContain(how.description);
  expect(blocks.find((s) => s["@type"] === "HowTo")).toMatchObject({
    name: how.name,
    description: how.description,
    step: how.steps.map((step) => ({ "@type": "HowToStep", ...step })),
  });
  expect(
    Array.from(
      visible.matchAll(/<li><h3>(.*?)<\/h3><p>(.*?)<\/p><\/li>/g),
      ([, name, text]) => ({ name, text }),
    ),
  ).toEqual(how.steps);
  expect(blocks.find((s) => s["@type"] === "FAQPage").mainEntity).toEqual(
    faq.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  );
  expect(
    Array.from(
      visible.matchAll(/<div class="faq"><h3>(.*?)<\/h3><p>(.*?)<\/p>/g),
      ([, question, answer]) => ({ question, answer }),
    ),
  ).toEqual(faq);
}
it("publishes the complete canonical inventory and core answers", () => {
  const text = readFileSync("public/llms.txt", "utf8");
  disclosures(text);
  const urls = Array.from(text.matchAll(/^- \[[^\]]+\]\((https:\/\/[^)]+)\)$/gm), (m) => m[1]);
  expect(new Set(urls).size).toBe(29);
  expect(urls.sort()).toEqual(
    sitemap()
      .map((s) => s.url)
      .sort(),
  );
  for (const url of urls)
    if (url !== root) expect(url.endsWith("/")).toBe(false);
  for (const { question, answer } of HOME_FAQS)
    expect(text).toContain("Q: " + question + "\nA: " + answer);
});
it("discloses processing on the canonical privacy page", () => {
  const html = render(Privacy());
  disclosures(html.replaceAll("&amp;", "&"));
  expect(metadata.alternates?.canonical).toBe("/privacy");
  breadcrumb(html, "Privacy Policy", "privacy");
});
it("matches the homepage preview, instructions and FAQs", () => {
  const html = render(Home());
  expect(HOME_FAQS).toHaveLength(6);
  expect(HOME_HOWTO.steps).toHaveLength(4);
  checkContent(html, HOME_HOWTO, HOME_FAQS);
  const app = schemas(html).find((s) => s["@type"] === "SoftwareApplication");
  expect(app).toEqual({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Tonefolio",
    url: root,
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Web Browser",
    description: HOME_HOWTO.description,
    publisher: { "@type": "Organization", name: "Aiotfy" },
  });
});
it.each(GEO_GUIDES)(
  "renders $slug with matching instructions, table, links and FAQs",
  async (g) => {
    const params = Promise.resolve({ guide: g.slug });
    expect(generateStaticParams()).toHaveLength(15);
    expect(generateStaticParams()).toContainEqual({ guide: g.slug });
    expect((await generateMetadata({ params })).alternates?.canonical).toBe(
      "/" + g.slug,
    );
    const html = render(await Guide({ params }));
    breadcrumb(html, g.title, g.slug);
    expect(g.faq).toHaveLength(4);
    expect(g.checklist).toHaveLength(g.slug.includes("selfie") ? 5 : 4);
    checkContent(
      html,
      { name: g.h1, description: g.description, steps: g.checklist },
      g.faq,
    );
    expect(html).toContain('<div class="tableScroll"');
    expect(html).toContain(
      '<p class="tableHint">Swipe horizontally to view full table</p>',
    );
    expect(
      Array.from(html.matchAll(/<tr>(.*?)<\/tr>/g), (m) =>
        Array.from(m[1].matchAll(/<t[dh][^>]*>(.*?)<\/t[dh]>/g), (c) => c[1]),
      ),
    ).toEqual([g.headers, ...g.rows]);
    for (const path of g.relatedLinks)
      expect(html).toContain('href="' + path + '"');
  },
);
it("renders exactly the approved footer matrix and single navigation menu", () => {
  const html = render(Layout({ children: null }));
  expect(html).toContain(
    '<nav><a href="/#guides">Guides</a><a href="/privacy">Privacy</a><a href="/#pricing">Pricing</a></nav>',
  );
  const footer = html.match(/<footer[^>]*>(.*?)<\/footer>/s)![1];
  expect(footer).toContain("<small>by Aiotfy</small>");
  expect(footer).toContain('href="mailto:' + contact + '"');
  expect(footer).toContain('href="/privacy">Privacy Policy</a>');
  expect(footer).not.toMatch(/href="https:\/\/(?:solo\.)?aiotfy\.com\/?"/);
  const names = [
    "LocalLedger",
    "W9Ready",
    "KitPick",
    "MemorialCard",
    "StockLabel",
    "DepositProof",
    "RedactLocal",
    "VisaTimeline",
    "BundleIndex",
    "BriefDeck",
    "SeatPatch",
    "Sutra",
  ];
  expect(
    Array.from(footer.matchAll(/href="(https:[^"]+)">([^<]+)<\/a>/g), (m) =>
      m.slice(1),
    ),
  ).toEqual(
    names.map((name) => [
      name === "Sutra"
        ? "https://sutravedic.com/"
        : "https://" +
          (name === "RedactLocal" ? "redact" : name.toLowerCase()) +
          ".aiotfy.com/",
      name,
    ]),
  );
  for (const { guide } of generateStaticParams())
    expect(footer).toContain('href="/' + guide + '"');
});
it("prefers the Clipboard API", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  expect(await copyTextWithFallback(root)).toBe(true);
  expect(writeText).toHaveBeenCalledWith(root);
});
it.each([
  [true, true],
  [false, true],
  [true, false],
])(
  "falls back and cleans up with rejection=%s and selection copy=%s",
  async (reject, success) => {
    vi.stubGlobal(
      "navigator",
      reject
        ? { clipboard: { writeText: vi.fn().mockRejectedValue(Error()) } }
        : {},
    );
    const field = { style: {}, select: vi.fn(), remove: vi.fn(), value: "" };
    const execCommand = vi.fn(() => success);
    vi.stubGlobal("document", {
      createElement: () => field,
      body: { appendChild: vi.fn() },
      execCommand,
    });
    expect(await copyTextWithFallback(root)).toBe(success);
    expect(execCommand).toHaveBeenCalledWith("copy");
    expect(field.value).toBe(root);
    expect(field.select).toHaveBeenCalledOnce();
    expect(field.remove).toHaveBeenCalledOnce();
  },
);

it("passes CL-019 Wave 2 gates for new guides and homepage canonical P2", async () => {
  const wave2Slugs = [
    "color-analysis-sample-profile",
    "hair-dye-makeup-color-analysis-photo",
  ];
  for (const slug of wave2Slugs) {
    const g = GEO_GUIDES.find((item) => item.slug === slug);
    expect(g).toBeDefined();
    const words = g!.directAnswer.trim().split(/\s+/).filter(Boolean);
    expect(words.length).toBeGreaterThanOrEqual(40);
    expect(words.length).toBeLessThanOrEqual(60);
    expect(g!.headers).toEqual(["Symptom", "Likely cause", "What to check or fix"]);
    expect(g!.relatedLinks).toContain("/");
    expect(g!.relatedLinks.some((p) => p.includes("pricing"))).toBe(false);
    const html = render(await Guide({ params: Promise.resolve({ guide: slug }) }));
    const visible = html.replace(/<script[^>]*>.*?<\/script>/gs, "").replace(/<[^>]+>/g, " ");
    expect(visible).not.toMatch(/[\u2013\u2014!$]|\b(?:price|prices|pricing|offers|trial|HIPAA|SOC\s*2|GDPR|ROI)\b|\.pages\.dev|\.vercel\.app|0 bytes\s+uploaded|zero[- ]upload|100%\s+browser-local/i);
  }
  const homeRendered = render(Home());
  expect(homeRendered).toContain('rel="canonical" href="https://tonefolio.aiotfy.com/"');
  expect(homeRendered).toContain('property="og:url" content="https://tonefolio.aiotfy.com/"');
  const builtHomePath = ".next/server/app/index.html";
  const { existsSync } = await import("node:fs");
  if (existsSync(builtHomePath)) {
    const homeHtml = readFileSync(builtHomePath, "utf8");
    expect(homeHtml).toContain('rel="canonical" href="https://tonefolio.aiotfy.com/"');
    expect(homeHtml).toContain('property="og:url" content="https://tonefolio.aiotfy.com/"');
    for (const slug of wave2Slugs) {
      const gHtml = readFileSync(".next/server/app/" + slug + ".html", "utf8");
      expect(gHtml).toContain('rel="canonical" href="https://tonefolio.aiotfy.com/' + slug + '"');
      expect(gHtml).toContain('property="og:url" content="https://tonefolio.aiotfy.com/' + slug + '"');
    }
  }
});
