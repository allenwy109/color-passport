import { existsSync, mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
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
it("reserves in the temporary ledger on Vercel without VISION_DB_PATH", async () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "vision-test-"));
  vi.spyOn(os, "tmpdir").mockReturnValue(dir);
  vi.stubEnv("VERCEL", "1");
  vi.stubEnv("VISION_DB_PATH", undefined);
  vi.resetModules();
  let ledger: ReturnType<typeof guard> | undefined;
  try {
    ledger = (await import("../src/lib/vision/budget-guard")).budgetGuard;
    expect(ledger.reserve("a").allowed).toBe(true);
    expect(existsSync(path.join(dir, "color-passport-vision.sqlite"))).toBe(true);
  } finally {
    ledger?.["db"]?.close();
    vi.resetModules();
    rmSync(dir, { recursive: true, force: true });
  }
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
  ["test-key", "monthly_hard_cap"],
  ["test-key", "daily_budget_cap"],
])("never fetches on fallback %s %s", async (key, reason) => {
  vi.stubEnv("OPENAI_API_KEY", key);
  vi.stubGlobal("fetch", vi.fn());
  const data = { imageBase64: "sample" };
  const result = await analyze(
    data,
    "a",
    guard(reason === "daily_budget_cap" ? { dailyCap: 0 } : { monthlyCap: 0 }),
  );
  expect(result).toMatchObject({
    provider: "deterministic-fallback",
    degraded: true,
    degradeReason: reason,
  });
  expect(fetch).not.toHaveBeenCalled();
  expect(console.warn).toHaveBeenCalled();
  expect(data.imageBase64).toBeUndefined();
});
it("reserves before a provider call and blocks excess calls", async () => {
  vi.stubEnv("OPENAI_API_KEY", "test-key");
  const g = guard();
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({
        choices: [{ message: { content: JSON.stringify({ seasonId: "bright-winter" }) } }],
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

it("blocks the eleventh daily request before fetch", async () => {
  vi.stubEnv("OPENAI_API_KEY", "test-key");
  vi.stubGlobal("fetch", vi.fn());
  const g = guard();
  const now = Date.now();
  for (const hoursAgo of [2, 1])
    for (let i = 0; i < 5; i++)
      expect(g.reserve("a", now - hoursAgo * 3600000).allowed).toBe(true);
  expect(await analyze({ imageBase64: "sample" }, "a", g)).toMatchObject({
    degraded: true,
    provider: "deterministic-fallback",
    degradeReason: "ip_daily_limit",
  });
  expect(fetch).not.toHaveBeenCalled();
});

it.each([
  [undefined, undefined, 0.005],
  ["0.001", undefined, 0.005],
  [undefined, "0.001", 0.005],
  [undefined, "0.012", 0.012],
  ["0.009", "0.012", 0.009],
] as const)("prices preferred %s and legacy %s at %s", (cost, legacy, expected) => {
  vi.stubEnv("VISION_COST_PER_CALL_USD", cost);
  vi.stubEnv("VISION_ESTIMATED_COST_USD", legacy);
  const g = guard({ dailyCap: expected * 2 });
  expect(g.reserve("a").allowed).toBe(true);
  expect(g.reserve("b").allowed).toBe(true);
  expect(g.reserve("c")).toMatchObject({ reason: "daily_budget_cap" });
  expect(guard({ dailyCap: expected - 0.000001 }).reserve("a").allowed).toBe(false);
});
