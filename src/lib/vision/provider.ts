import { SEASONS, findSeason } from "../color-seasons";
import { classify, profile, type Input } from "./deterministic";
import budgetGuard from "./budget-guard";
const model = "gemini-2.5-flash-lite";
export async function analyze(input: Input, ip: string, guard = budgetGuard) {
  const fallback = (degradeReason: string) => {
    console.warn("Local color analysis", degradeReason);
    return {
      ...classify(input),
      degraded: true,
      degradeReason,
      provider: "deterministic-fallback" as const,
    };
  };
  const key = process.env.GEMINI_API_KEY;
  try {
    if (!key) return fallback("missing_api_key");
    if (!input.imageBase64) return fallback("local_analysis");
    const check = guard.reserve(ip);
    if (!check.allowed) return fallback(check.reason);
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" +
        model +
        ":generateContent",
      {
        cache: "no-store",
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text:
                    "Select a personal color season by undertone, contrast, depth and clarity. Do not infer ancestry or assume olive or yellow means warm. Metal, white, contrast, depth, clarity preferences: " +
                    JSON.stringify(input.quiz ?? []),
                },
                {
                  inline_data: {
                    mime_type: "image/jpeg",
                    data: input.imageBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: { type: "STRING", enum: SEASONS.map((s) => s.id) },
            maxOutputTokens: 64,
          },
        }),
      },
    );
    if (!response.ok) return fallback("api_error");
    const id = JSON.parse(
      (await response.json()).candidates[0].content.parts[0].text,
    );
    if (!findSeason(id)) return fallback("invalid_response");
    return {
      ...profile(id, classify(input).confidence, input.mode),
      provider: model,
      degraded: false,
    };
  } catch {
    return fallback("api_error");
  } finally {
    delete input.imageBase64;
  }
}
