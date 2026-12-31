import { billingSandboxOrigin } from "../src/lib/billing-sandbox";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/checkout/route";
import { funnel } from "@/lib/funnel";

const create = vi.hoisted(() => vi.fn());
vi.mock("@/lib/checkout", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/checkout")>()),
  stripeClient: () => ({ checkout: { sessions: { create } } }),
}));

const capture = vi.fn();
const site = "tonefolio";
const season = "bright-spring";
const focus = "menswear";
const tiers = [
  { tier: "early-bird", price: 15, cents: 1500 },
  { tier: "standard", price: 19, cents: 1900 },
] as const;

beforeEach(() => {
  vi.stubGlobal("window", { posthog: { capture } });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it("attributes sample clicks to the selected season and focus", () => {
  funnel.sample(season, focus);
  expect(capture).toHaveBeenCalledExactlyOnceWith("sample_try", {
    site, season, focus,
  });
});

it.each(["sample", "photo", "quiz", "photo_and_quiz"] as const)(
  "attributes a free result to %s",
  (source) => {
    funnel.result(season, focus, source);
    expect(capture).toHaveBeenCalledExactlyOnceWith("free_result_view", {
      site, season, focus, source,
    });
  },
);

it("distinguishes pricing views before and after a result", () => {
  funnel.pricing();
  funnel.pricing(season);
  expect(capture.mock.calls).toEqual([
    ["pricing_view", { site, season: "none", has_result: 0 }],
    ["pricing_view", { site, season, has_result: 1 }],
  ]);
});

it.each(tiers)("tracks $tier checkout in dollars", ({ tier, price }) => {
  funnel.checkout(tier, season, focus);
  expect(capture).toHaveBeenCalledExactlyOnceWith("checkout_start", {
    site, tier, price, season, focus,
  });
});

const page = readFileSync("src/app/home-client.tsx", "utf8");

it("keeps Pricing mounted and guards the first intersection across season changes", () => {
  expect(page).toContain("<Pricing season={season} focus={mode} />");
  expect(page).not.toMatch(/<Pricing\b[^>]*\bkey=/);
  expect(page).toContain("e.isIntersecting && !viewedRef.current");
  expect(page).toContain("viewedRef.current = true");
  expect(page).toContain("funnel.pricing(seasonRef.current?.id)");
});

it("links the passport to pricing and retains the PNG download", () => {
  const passport = page.match(/id="passport"[^]*?<\/section>/)?.[0];
  expect(passport).toMatch(/className="actions">\s*<a className="primary" href="#pricing">\s*Unlock Full 5-Page PDF \(\$15 \/ \$19\)/);
  expect(passport?.replace(/\s+/g, " ")).toContain('className="secondary" onClick={() => downloadCard(season)}');
  expect(passport).toContain("Download 9:16 Share Card (PNG)");
});

it("wires both priced buttons to the checkout POST", () => {
  const pricing = page.slice(page.indexOf("function Pricing("));
  expect(pricing).toContain('id="pricing"');
  if (process.env.NEXT_PUBLIC_BILLING_ORIGIN) {
    expect(pricing).toContain('document.getElementById("billing-account")');
    expect(pricing).toContain("Select your test price in Purchases & subscriptions.");
  }
  expect(pricing).toContain('(["early-bird", "standard"] as const).map((tier, i)');
  expect(pricing).toContain('onClick={() => checkout(tier)}');
  expect(pricing).toContain('{i ? "Standard" : "Early Bird"} <code>{i ? "$19" : "$15"}</code>');
  expect(pricing).toContain("funnel.checkout(tier, season.id, focus)");
  expect(pricing).toMatch(/fetch\("\/api\/checkout", \{\s*method: "POST"/);
  expect(pricing).toContain("JSON.stringify({ season: season.id, tier, focus })");
});

it.each(tiers)("POST /api/checkout charges $cents cents for $tier", async ({ tier, cents }) => {
  const url = "https://checkout.example/" + tier;
  create.mockResolvedValueOnce({ url });
  const order = { season, tier, focus };
  const response = await POST(new Request("http://localhost/api/checkout", {
    method: "POST",
    body: JSON.stringify(order),
  }));
  if (billingSandboxOrigin()) {
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: "Use Hub checkout" });
    expect(create).not.toHaveBeenCalled();
    return;
  }
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ url });
  expect(create).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
    metadata: order,
    line_items: [{
      quantity: 1,
      price_data: expect.objectContaining({ currency: "usd", unit_amount: cents }),
    }],
  }));
});
