import { verify } from "@/lib/checkout";
import { generateColorPassportPdf } from "@/lib/pdf/report";
export async function GET(req: Request) {
  const order = await verify(new URL(req.url).searchParams);
  if (!order) return new Response("Session unavailable", { status: 403 });
  const bytes = await generateColorPassportPdf(order.season);
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition":
        'attachment; filename="tonefolio-color-passport-' +
        order.season.id +
        '.pdf"',
      "Cache-Control": "private, no-store",
    },
  });
}
