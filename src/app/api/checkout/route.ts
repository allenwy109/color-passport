import { billingSandboxOrigin } from "@/lib/billing-sandbox";

export async function POST(_req: Request) {
  const error = billingSandboxOrigin() ? "Use Hub checkout" : "Checkout unavailable";
  return Response.json({ error }, { status: 403 });
}
