import { billingSandboxOrigin } from "./billing-sandbox";
import Stripe from "stripe";
import { cookies } from "next/headers";
import { findSeason, type Mode } from "./color-seasons";
export type Order = {
  season: string;
  tier: "early-bird" | "standard";
  focus: Mode;
};
export function validOrder(o: Partial<Order>): o is Order {
  return (
    !!o &&
    !!findSeason(o.season) &&
    (o.tier === "early-bird" || o.tier === "standard") &&
    (o.focus === "womenswear" || o.focus === "menswear")
  );
}
export const amount = (o: Order) => (o.tier === "early-bird" ? 1500 : 1900);
export function stripeClient() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  if (!/^[sr]k_test_/.test(key)) throw Error("Test credentials required");
  return new Stripe(key);
}
export const receipt = (id: string, o: Order) =>
  [id, o.season, o.tier, o.focus].join(".");
export async function verify(params: URLSearchParams) {
  if (billingSandboxOrigin()) return null;
  const o = Object.fromEntries(params);
  const id = params.get("session_id");
  if (
    !id ||
    !/^cs_test_[a-zA-Z0-9_]+$/.test(id) ||
    !validOrder(o) ||
    params.get("mode") !== "test"
  )
    return null;
  const stripe = stripeClient();
  if (!stripe) {
    if (
      !id.startsWith("cs_test_demo_") ||
      (await cookies()).get("tf_demo")?.value !== receipt(id, o)
    )
      return null;
  } else {
    const s = await stripe.checkout.sessions.retrieve(id).catch(() => null);
    if (
      !s ||
      s.livemode ||
      s.payment_status !== "paid" ||
      s.status !== "complete" ||
      s.currency !== "usd" ||
      s.amount_total !== amount(o) ||
      s.metadata?.season !== o.season ||
      s.metadata.tier !== o.tier ||
      s.metadata.focus !== o.focus
    )
      return null;
  }
  return { season: findSeason(o.season)!, focus: o.focus };
}
