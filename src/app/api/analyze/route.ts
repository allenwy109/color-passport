import { analyze } from "@/lib/vision/provider";
import { questions, type Input } from "@/lib/vision/deterministic";
const max = 2 * 1024 * 1024;
const fail = (status: number) =>
  Response.json(
    {
      error:
        status === 413
          ? "Photo exceeds 2 MB."
          : "Check the photo or quiz answers.",
    },
    { status },
  );
const rgb = (a: unknown) =>
  Array.isArray(a) &&
  a.length === 3 &&
  a.every((n) => Number.isFinite(n) && n >= 0 && n <= 255);
async function read(req: Request) {
  const reader = req.body!.getReader();
  const decoder = new TextDecoder();
  let size = 0,
    body = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) {
      void reader.cancel();
      return null;
    }
    body += decoder.decode(value, { stream: true });
  }
  return JSON.parse(body + decoder.decode()) as Input;
}
export async function POST(req: Request) {
  if (Number(req.headers.get("content-length")) > max) return fail(413);
  try {
    const data = await read(req);
    if (data === null) return fail(413);
    const { quiz, skinStats: s, mode } = data;
    if (
      (!quiz && !s && !data.imageBase64) ||
      (mode !== undefined && !["menswear", "womenswear"].includes(mode)) ||
      (quiz !== undefined &&
        (!Array.isArray(quiz) ||
          quiz.length !== 5 ||
          !quiz.every((v, i) => questions[i].slice(1).includes(v)))) ||
      (s !== undefined && (!rgb(s.skin) || !rgb(s.hair))) ||
      (data.imageBase64 !== undefined &&
        (typeof data.imageBase64 !== "string" ||
          !/^\/9j\/[a-zA-Z0-9+/]+=*$/.test(data.imageBase64)))
    )
      return fail(400);
    const ip =
      req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ||
      req.headers.get("x-real-ip") ||
      "local";
    return Response.json(await analyze(data, ip), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return fail(400);
  }
}
