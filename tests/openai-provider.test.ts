import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { SEASONS } from "../src/lib/color-seasons";
import { createVisionBudgetGuard } from "../src/lib/vision/budget-guard";
import { analyze } from "../src/lib/vision/provider";

const completion = (content: string) =>
  Response.json({ choices: [{ message: { content } }] });

beforeEach(() => {
  vi.stubEnv("OPENAI_API_KEY", "test-key");
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("fetch", vi.fn());
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("keeps quiz-only analysis local", async () => {
  const guard = createVisionBudgetGuard();
  const reserve = vi.spyOn(guard, "reserve");
  expect(await analyze({ quiz: ["Silver"] }, "a", guard)).toMatchObject({
    degraded: true,
    provider: "deterministic-fallback",
    degradeReason: "local_analysis",
  });
  expect(reserve).not.toHaveBeenCalled();
  expect(fetch).not.toHaveBeenCalled();
});

it.each([undefined, "custom-model"])("uses the configured model (%s)", async (override) => {
  vi.stubEnv("OPENAI_VISION_MODEL", override);
  const model = override ?? "gpt-6-luna";
  const guard = createVisionBudgetGuard();
  const reserve = vi.spyOn(guard, "reserve");
  const timeout = vi.spyOn(AbortSignal, "timeout");
  const quiz = ["Silver", "Crisp white", "High", "Deep", "Bright"];
  const input = { imageBase64: "sample", quiz };
  vi.mocked(fetch).mockResolvedValue(completion(JSON.stringify({ seasonId: "bright-winter" })));
  expect(await analyze(input, "a", guard)).toMatchObject({
    provider: "openai-vision",
    seasonId: "bright-winter",
    degraded: false,
  });
  expect(input).not.toHaveProperty("imageBase64");
  expect(reserve).toHaveBeenCalledBefore(vi.mocked(fetch));
  expect(timeout).toHaveBeenCalledWith(12000);
  expect(fetch).toHaveBeenCalledTimes(1);
  const [url, init] = vi.mocked(fetch).mock.calls[0];
  expect(url).toBe("https://api.openai.com/v1/chat/completions");
  expect(init).toMatchObject({
    method: "POST",
    cache: "no-store",
    signal: timeout.mock.results[0].value,
    headers: { Authorization: "Bearer test-key", "Content-Type": "application/json" },
  });
  expect(SEASONS).toHaveLength(12);
  expect(JSON.parse(String(init?.body))).toEqual({
    model,
    messages: [
      { role: "system", content: expect.stringContaining(JSON.stringify(quiz)) },
      {
        role: "user",
        content: [{
          type: "image_url",
          image_url: { url: "data:image/jpeg;base64,sample", detail: "low" },
        }],
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "season",
        strict: true,
        schema: {
          type: "object",
          properties: { seasonId: { type: "string", enum: SEASONS.map((s) => s.id) } },
          required: ["seasonId"],
          additionalProperties: false,
        },
      },
    },
    reasoning_effort: "none",
    max_completion_tokens: 128,
  });
});

it.each([
  ["non-2xx", () => new Response("test-key", { status: 429 }), "api_error"],
  ["malformed body", () => new Response("test-key"), "api_error"],
  ["malformed content", () => completion("test-key"), "api_error"],
  ["missing choice", () => Response.json({}), "invalid_response"],
  ["unknown season", () => completion('{"seasonId":"test-key"}'), "invalid_response"],
  ["fetch error", () => { throw new Error("test-key"); }, "api_error"],
  ["timeout", () => { throw new DOMException("test-key", "TimeoutError"); }, "api_error"],
] as const)("fails safely on %s", async (_, respond, reason) => {
  vi.mocked(fetch).mockImplementation(async () => respond());
  const input = { imageBase64: "private-photo" };
  const result = await analyze(input, "a", createVisionBudgetGuard());
  expect(result).toMatchObject({
    degraded: true,
    provider: "deterministic-fallback",
    degradeReason: reason,
  });
  expect(JSON.stringify(result)).not.toMatch(/test-key|stack|private-photo/i);
  expect(console.warn).toHaveBeenCalledExactlyOnceWith("Local color analysis", reason);
  expect(input).not.toHaveProperty("imageBase64");
});
