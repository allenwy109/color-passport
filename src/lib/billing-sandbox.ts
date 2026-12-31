import { billingOrigin as allowedOrigin } from "./billingOrigin.mjs";
export function billingSandboxOrigin() {
  const origin = process.env.NEXT_PUBLIC_BILLING_ORIGIN;
  return allowedOrigin(origin) || null;
}
