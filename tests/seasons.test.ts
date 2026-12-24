import { it, expect } from "vitest";
import { SEASONS, SAMPLE_PROFILES } from "../src/lib/color-seasons";
it("covers twelve distinct passports and two samples", () => {
  expect(new Set(SEASONS.map((s) => s.passportId)).size).toBe(12);
  expect(SEASONS.map((s) => s.id)).toEqual(
    "light-spring warm-spring bright-spring light-summer cool-summer soft-summer soft-autumn warm-autumn deep-autumn deep-winter cool-winter bright-winter".split(
      " ",
    ),
  );
  expect(SAMPLE_PROFILES.map((s) => s.seasonId)).toEqual([
    "warm-autumn",
    "deep-winter",
  ]);
  expect(JSON.stringify(SEASONS)).not.toMatch(/tri[a]l|[\u2013\u2014]/i);
});
it.each(SEASONS)("$name has a complete atlas", (s) => {
  expect(s.coreSwatches).toHaveLength(6);
  expect(s.avoidColors).toHaveLength(6);
  expect(s.fullPalette).toHaveLength(30);
  expect(new Set(s.fullPalette.map((c) => c.hex)).size).toBe(30);
  for (const c of [...s.coreSwatches, ...s.avoidColors, ...s.fullPalette])
    expect(c.hex).toMatch(/^#[A-F0-9]{6}$/);
  for (const c of s.avoidColors)
    expect(s.coreSwatches.map((a) => a.name)).toContain(c.alternative);
});
