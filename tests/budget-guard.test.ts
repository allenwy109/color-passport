import { it, expect, vi, afterEach, beforeEach } from "vitest";
import { createVisionBudgetGuard as guard } from "../src/lib/vision/budget-guard";
import { analyze } from "../src/lib/vision/provider";
beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
it("enforces both rolling IP windows", () => {
  const g = guard(),
    t = Date.UTC(2026, 0, 1);
  for (let i = 0; i < 5; i++) expect(g.reserve("a", t).allowed).toBe(true);
  expect(g.reserve("a", t)).toMatchObject({ reason: "ip_hourly_limit" });
  for (let i = 0; i < 5; i++)
    expect(g.reserve("a", t + 3600000).allowed).toBe(true);
  expect(g.reserve("a", t + 7200000)).toMatchObject({
    reason: "ip_daily_limit",
  });
  expect(g.reserve("a", t + 86400000).allowed).toBe(true);
});
it("shares the daily cap across clients", () => {
  const g = guard({ cost: 0.11 });
  for (let i = 0; i < 3; i++) expect(g.reserve(String(i)).allowed).toBe(true);
  expect(g.reserve("b")).toMatchObject({ reason: "daily_budget_cap" });
});
it("stops at ten dollars and resets in the next UTC month", () => {
  const g = guard({ cost: 0.01 });
  for (let d = 1; d <= 31; d++)
    for (let i = 0; i < (d === 31 ? 10 : 33); i++)
      expect(g.reserve(String(i), Date.UTC(2026, 0, d)).allowed).toBe(true);
  expect(g.reserve("more", Date.UTC(2026, 0, 31))).toMatchObject({
    reason: "monthly_hard_cap",
  });
  expect(g.reserve("more", Date.UTC(2026, 1, 1)).allowed).toBe(true);
});
it.each([
  ["", "missing_api_key"],
  ["fake", "monthly_hard_cap"],
  ["fake", "daily_budget_cap"],
])("never fetches on fallback %s %s", async (key, reason) => {
  vi.stubEnv("GEMINI_API_KEY", key);
  vi.stubGlobal("fetch", vi.fn());
  const data = { imageBase64: "sample" };
  const result = await analyze(
    data,
    "a",
    guard(reason === "daily_budget_cap" ? { dailyCap: 0 } : { monthlyCap: 0 }),
  );
  expect(result).toMatchObject({ degraded: true, degradeReason: reason });
  expect(fetch).not.toHaveBeenCalled();
  expect(console.warn).toHaveBeenCalled();
  expect(data.imageBase64).toBeUndefined();
});
it("reserves before a provider call and blocks excess calls", async () => {
  vi.stubEnv("GEMINI_API_KEY", "fake");
  const g = guard();
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({
        candidates: [
          { content: { parts: [{ text: JSON.stringify("bright-winter") }] } },
        ],
      }),
    ),
  );
  for (let i = 0; i < 5; i++) {
    const photo = { imageBase64: "sample" };
    expect(await analyze(photo, "a", g)).toMatchObject({
      seasonId: "bright-winter",
      degraded: false,
    });
    expect(photo.imageBase64).toBeUndefined();
  }
  expect(await analyze({ imageBase64: "sample" }, "a", g)).toMatchObject({
    degraded: true,
    degradeReason: "ip_hourly_limit",
  });
  expect(fetch).toHaveBeenCalledTimes(5);
});
