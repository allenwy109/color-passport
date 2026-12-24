import type { Order } from "./checkout";
import type { Mode } from "./color-seasons";
import { track } from "./telemetry";

export type ResultSource = "sample" | "photo" | "quiz" | "photo_and_quiz";

export const funnel = {
  sample(season: string, focus: Mode) {
    track("sample_try", { season, focus });
  },
  result(season: string, focus: Mode, source: ResultSource) {
    track("free_result_view", { season, focus, source });
  },
  pricing(season?: string) {
    track("pricing_view", {
      season: season ?? "none",
      has_result: season ? 1 : 0,
    });
  },
  checkout(tier: Order["tier"], season: string, focus: Mode) {
    track("checkout_start", {
      tier,
      price: tier === "early-bird" ? 15 : 19,
      season,
      focus,
    });
  },
};
