import { billingSandboxOrigin } from "../src/lib/billing-sandbox";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";

const production = "https://tonefolio.aiotfy.com";
const localhost = "http://localhost:3000";

vi.mock("next/font/google", () => ({
  DM_Sans: () => ({ variable: "sans" }),
  DM_Mono: () => ({ variable: "mono" }),
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

it.each([
  [undefined, production],
  [localhost, localhost],
] as const)("uses NEXT_PUBLIC_SITE_URL=%s for public URLs", async (value, origin) => {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", value);
  const { SITE } = await import("../src/lib/brand");
  const { default: sitemap } = await import("../src/app/sitemap");
  const { default: robots } = await import("../src/app/robots");
  const { metadata } = await import("../src/app/layout");

  expect(SITE).toBe(origin);
  expect(sitemap()).toHaveLength(29);
  for (const { url } of sitemap()) expect(new URL(url).origin).toBe(origin);
  expect(robots().sitemap).toBe(origin + "/sitemap.xml");
  const base = metadata.metadataBase;
  expect(base?.href).toBe(origin + "/");
  const { default: Home } = await import("../src/app/page");
  const homeHtml = renderToStaticMarkup(Home());
  expect(homeHtml).toContain('rel="canonical" href="' + origin + '/"');
  expect(homeHtml).toContain('property="og:url" content="' + origin + '/"');
});

it("sends production return URLs to Stripe by default", async () => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", undefined);
  const create = vi.fn().mockResolvedValue({ url: "https://example.org" });
  vi.doMock("../src/lib/checkout", async (importOriginal) => ({
    ...(await importOriginal<typeof import("../src/lib/checkout")>()),
    stripeClient: () => ({ checkout: { sessions: { create } } }),
  }));
  try {
    const { POST } = await import("../src/app/api/checkout/route");
    const order = { season: "bright-spring", tier: "standard", focus: "menswear" };
    const response = await POST(new Request(localhost + "/api/checkout", {
      method: "POST",
      body: JSON.stringify(order),
    }));
    if (billingSandboxOrigin()) {
      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({ error: "Use Hub checkout" });
      expect(create).not.toHaveBeenCalled();
      return;
    }
    expect(create).toHaveBeenCalledWith(expect.objectContaining({
      success_url: production + "/success?mode=test&season=bright-spring&tier=standard&focus=menswear&session_id={CHECKOUT_SESSION_ID}",
      cancel_url: production + "/#pricing",
    }));
  } finally {
    vi.doUnmock("../src/lib/checkout");
  }
});

it("credits Aiotfy in the rendered footer", async () => {
  const { default: Layout } = await import("../src/app/layout");
  const html = renderToStaticMarkup(Layout({ children: null }));
  expect(html).toContain('href="mailto:tonefolio@aiotfy.com"');
  expect(html.match(/<footer\b[^>]*>(.*?)<\/footer>/s)?.[1]).toContain("by Aiotfy");
});

it("keeps the old hostname out of source, public files and example settings", () => {
  const files = [".env.example", "README.md"];
  for (const dir of ["src", "public"]) {
    for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
      if (entry.isFile()) files.push(join(entry.parentPath, entry.name));
    }
  }
  for (const file of files) {
    expect(readFileSync(file, "utf8"), file).not.toMatch(/tonefolio\.vercel\.app/i);
  }
});
