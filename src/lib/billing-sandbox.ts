export function billingSandboxOrigin() {
  const origin = process.env.NEXT_PUBLIC_BILLING_SANDBOX;
  return origin === "https://billing-sandbox.aiotfy.com" ? origin : null;
}
