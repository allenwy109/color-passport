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
function calls(){
  expect(capture).not.toHaveBeenCalled();
  return window.__colorPassportEvents?.map(({event,...props})=>[event,props]);
}
const site = "tonefolio";
const season = "bright-spring";
const focus = "menswear";
const tiers = [
  { tier: "early-bird", price: 15, cents: 1500 },
  { tier: "standard", price: 19, cents: 1900 },
] as const;

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_HQ_ENABLED","true");
  vi.stubEnv("NEXT_PUBLIC_BILLING_SANDBOX","");
  vi.stubGlobal("window", {location:{origin:"https://tonefolio.aiotfy.com"},navigator:{},localStorage:{getItem:()=>"yes"}, posthog: { capture } });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

it("attributes sample clicks to the selected season and focus", () => {
  funnel.sample(season, focus);
  expect(calls()).toEqual([["sample_try", {
    site, season, focus,
  }]]);
});

it.each(["sample", "photo", "quiz", "photo_and_quiz"] as const)(
  "attributes a free result to %s",
  (source) => {
    funnel.result(season, focus, source);
    expect(calls()).toEqual([["free_result_view", {
      site, season, focus, source,
    }]]);
  },
);

it("distinguishes pricing views before and after a result", () => {
  funnel.pricing();
  funnel.pricing(season);
  expect(calls()).toEqual([
    ["pricing_view", { site, season: "none", has_result: 0 }],
    ["pricing_view", { site, season, has_result: 1 }],
  ]);
});

it.each(tiers)("tracks $tier checkout in dollars", ({ tier, price }) => {
  funnel.checkout(tier, season, focus);
  expect(calls()).toEqual([["checkout_start", {
    site, tier, price, season, focus,
  }]]);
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
  expect(passport?.replace(/\s+/g, " ")).toContain(`className="secondary" onClick={async()=>{await downloadCard(season);hqEvent('export')}}`);
  expect(passport).toContain("Download 9:16 Share Card (PNG)");
});

it("keeps both prices disabled until the Hub panel loads and never posts to legacy checkout", () => {
  const pricing = page.slice(page.indexOf("function Pricing("));
  expect(pricing).toContain('id="pricing"');
  expect(pricing).toContain('billingOrigin(process.env.NEXT_PUBLIC_BILLING_ORIGIN)');
  expect(pricing).toContain('disabled={!hub || !ready}');
  expect(pricing).toMatch(/if \(document.getElementById\("billing-account"\)\) \{\s*setReady\(true\)/);
  expect(pricing).toContain("if (!account) return;");
  expect(pricing).not.toContain("/api/checkout");
  expect(pricing).toContain('(["early-bird", "standard"] as const).map((tier, i)');
  expect(pricing).toContain('onClick={() => checkout(tier)}');
  expect(pricing).toContain('{i ? "Standard" : "Early Bird"} <code>{i ? "$19" : "$15"}</code>');
  expect(pricing).toContain("funnel.checkout(tier, season.id, focus)");
  expect(pricing).toContain("account.focus({ preventScroll: true })");
  expect(pricing).toContain('button[aria-expanded="false"]');
});

it.each(tiers)("blocks legacy checkout for $tier", async ({ tier }) => {
  const order = { season, tier, focus };
  const response = await POST(new Request("http://localhost/api/checkout", {
    method: "POST",
    body: JSON.stringify(order),
  }));
  expect(response.status).toBe(403);
  expect(await response.json()).toEqual({
    error: billingSandboxOrigin() ? "Use Hub checkout" : "Checkout unavailable",
  });
  expect(create).not.toHaveBeenCalled();
});
