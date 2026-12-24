import { it, expect } from "vitest";
import { classify, type Input } from "../src/lib/vision/deterministic";
const cases: [Input, string][] = [
  [{ quiz: ["Gold", "Cream", "Medium", "Light", "Balanced"] }, "light-spring"],
  [{ quiz: ["Silver", "Crisp white", "Low", "Medium", "Soft"] }, "soft-summer"],
  [{ skinStats: { skin: [180, 160, 115], hair: [80, 70, 50] } }, "cool-summer"],
  [
    { mode: "menswear", quiz: ["Silver", "Both", "High", "Deep", "Bright"] },
    "deep-winter",
  ],
];
it.each(cases)("classifies %j consistently", (data, id) => {
  expect(classify(data)).toEqual(classify(data));
  expect(classify(data)).toMatchObject({
    seasonId: id,
    mode: data.mode ?? "womenswear",
  });
});
