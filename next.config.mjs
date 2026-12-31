import { billingOrigin } from "./src/lib/billingOrigin.mjs";
process.env.NEXT_FONT_GOOGLE_MOCKED_RESPONSES =
  process.cwd() + "/fonts/cache.cjs";
export default {
  // Give the client compiler a constant even when the public variable is absent.
  env: { NEXT_PUBLIC_BILLING_ORIGIN: billingOrigin(
      process.env.NEXT_PUBLIC_BILLING_ORIGIN ?? process.env.NEXT_PUBLIC_BILLING_SANDBOX
    ) },
  devIndicators: false,
  experimental: { cpus: 2 },
  async rewrites() {
    return [{ source: "/favicon.ico", destination: "/favicon.svg" }];
  },
};
