import { SEASONS, findSeason } from "../color-seasons";
import { classify, profile, type Input } from "./deterministic";
import budgetGuard from "./budget-guard";

const seasonIds = SEASONS.map((season) => season.id);
const responseFormat = {
  type: "json_schema",
  json_schema: {
    name: "season",
    strict: true,
    schema: {
      type: "object",
      properties: { seasonId: { type: "string", enum: seasonIds } },
      required: ["seasonId"],
      additionalProperties: false,
    },
  },
};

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
  const key = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_VISION_MODEL || "gpt-6-luna";
  try {
    if (!key) return fallback("missing_api_key");
    if (!input.imageBase64) return fallback("local_analysis");
    const check = guard.reserve(ip);
    if (!check.allowed) return fallback(check.reason);
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      cache: "no-store",
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content:
              "Select one of the 12 season IDs in the schema by undertone, contrast, depth and clarity. " +
              "Do not infer ancestry or assume olive or yellow means warm. " +
              "Quiz answers (metal, white, contrast, depth, clarity): " +
              JSON.stringify(input.quiz ?? []),
          },
          {
            role: "user",
            content: [
              {
                type: "image_url",
                image_url: {
                  url: "data:image/jpeg;base64," + input.imageBase64,
                  detail: "low",
                },
              },
            ],
          },
        ],
        response_format: responseFormat,
        reasoning_effort: "none",
        max_completion_tokens: 128,
      }),
    });
    if (!response.ok) return fallback("api_error");
    const body = await response.json();
    const content = body?.choices?.[0]?.message?.content;
    if (typeof content !== "string") return fallback("invalid_response");
    const season = findSeason(JSON.parse(content)?.seasonId);
    if (!season) return fallback("invalid_response");
    return {
      ...profile(season.id, classify(input).confidence, input.mode),
      provider: "openai-vision",
      degraded: false,
    };
  } catch {
    return fallback("api_error");
  } finally {
    delete input.imageBase64;
  }
}
