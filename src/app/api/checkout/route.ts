import { billingSandboxOrigin } from "@/lib/billing-sandbox";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { BRAND, SITE } from "@/lib/brand";
import { validOrder, amount, receipt, stripeClient } from "@/lib/checkout";
export async function POST(req: Request) {
  if (billingSandboxOrigin())
    return Response.json({ error: "Use Hub checkout" }, { status: 403 });
  // The legacy Stripe test/demo flow is for local development only.
  if (process.env.NODE_ENV === "production")
    return Response.json({ error: "Checkout unavailable" }, { status: 403 });
  const input = await req.json().catch(() => null);
  if (!validOrder(input))
    return Response.json({ error: "Invalid selection" }, { status: 400 });
  const { season, tier, focus } = input;
  const metadata = { season, tier, focus };
  const path =
    "/success?" +
    new URLSearchParams({ mode: "test", ...metadata }) +
    "&session_id=";
  try {
    const stripe = stripeClient();
    if (!stripe) {
      const id = "cs_test_demo_" + randomUUID().replaceAll("-", "");
      const res = NextResponse.json({ url: path + id });
      res.cookies.set("tf_demo", receipt(id, input), {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: req.url.startsWith("https:"),
        maxAge: 86400,
      });
      return res;
    }
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      metadata,
      success_url: new URL(path, SITE).href + "{CHECKOUT_SESSION_ID}",
      cancel_url: new URL("/#pricing", SITE).href,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: amount(input),
            product_data: { name: BRAND + " / " + season },
          },
        },
      ],
    });
    return Response.json({ url: session.url });
  } catch {
    return Response.json(
      { error: "Stripe Test Mode unavailable" },
      { status: 503 },
    );
  }
}
