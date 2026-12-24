import { findSeason, type Mode } from "../color-seasons";
export const questions = [
  ["Which metal brightens your face?", "Gold", "Silver", "Both"],
  ["Which white evens out your skin?", "Cream", "Crisp white", "Both"],
  [
    "How much contrast is there between your features?",
    "Low",
    "Medium",
    "High",
  ],
  ["Which shades frame your face best?", "Light", "Medium", "Deep"],
  ["Which colors make your eyes stand out?", "Soft", "Balanced", "Bright"],
];
export type Stats = { skin: number[]; hair: number[] };
export type Input = {
  imageBase64?: string;
  skinStats?: Stats;
  quiz?: string[];
  mode?: Mode;
};
export function profile(
  id: string,
  confidence: number,
  mode: Mode = "womenswear",
) {
  const s = findSeason(id)!;
  return {
    seasonId: id,
    confidence,
    mode,
    undertone: s.undertone,
    oliveNote: s.oliveNote,
    contrast: s.contrastLevel,
    depth: s.depthLevel,
  };
}
export function classify({ skinStats, quiz = [], mode }: Input) {
  const [metal, white, contrast, depth, clarity] = quiz;
  const [r, g, b] = skinStats?.skin ?? [170, 130, 110];
  const light = (rgb: number[]) => rgb[0] * 0.3 + rgb[1] * 0.6 + rgb[2] * 0.1;
  const hair = light(skinStats?.hair ?? [95, 75, 55]);
  const delta = Math.abs(light([r, g, b]) - hair);
  // Limit the influence of yellow surface pigment on the temperature vote.
  const cast = g - b > r - g;
  const vote =
    Number(metal === "Gold") -
    Number(metal === "Silver") +
    Number(white === "Cream") -
    Number(white === "Crisp white");
  const warm = vote ? vote > 0 : r - b > (cast ? 0.42 : 0.27) * r;
  const c = contrast ?? (delta > 100 ? "High" : delta < 48 ? "Low" : "Medium");
  const d =
    depth ??
    (hair > 145 ? "Light" : hair < 60 && delta > 70 ? "Deep" : "Medium");
  const tone =
    clarity ?? (c === "High" ? "Bright" : c === "Low" ? "Soft" : "Balanced");
  const pair =
    d === "Light" && c !== "High"
      ? ["light-spring", "light-summer"]
      : d === "Deep" && c !== "Low"
        ? ["deep-autumn", "deep-winter"]
        : tone === "Soft" || c === "Low"
          ? ["soft-autumn", "soft-summer"]
          : tone === "Bright"
            ? ["bright-spring", "bright-winter"]
            : c === "High" || (c === "Medium" && d === "Deep")
              ? ["warm-autumn", "cool-winter"]
              : hair < 85 ||
                  (d === "Medium" &&
                    metal === "Gold" &&
                    white === "Cream" &&
                    skinStats)
                ? ["warm-autumn", "cool-summer"]
                : ["warm-spring", "cool-summer"];
  return profile(
    pair[warm ? 0 : 1],
    0.45 +
      0.1 * Math.abs(vote) +
      (skinStats ? 0.1 : 0) +
      (quiz.length === 5 ? 0.1 : 0),
    mode,
  );
}
