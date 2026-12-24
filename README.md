# Tonefolio · Color Passport

Use Node 24 and npm. Run `npm run dev` for development. Run `npm run typecheck`, `npm test`, and `npm run build` before starting the production server with `npm start`.

The Latin DM Sans and DM Mono files in `fonts/` are from Fontsource with their licenses. Next's Google Fonts loader reads the pinned files through its response cache for offline builds.

## Configuration

- Set `NEXT_PUBLIC_SITE_URL` to the public origin before building. The default in `.env.example` is https://tonefolio.vercel.app. Use http://localhost:3000 for local Stripe return URLs.
- To enable PostHog, set the optional `NEXT_PUBLIC_POSTHOG_KEY` before building. `NEXT_PUBLIC_POSTHOG_HOST` defaults to `https://us.i.posthog.com`.
- With no `STRIPE_SECRET_KEY`, checkout returns a browser-bound demo session valid for one day. Use a Stripe test secret for hosted checkout. Only the latest demo session in each browser remains active.
- With no `OPENAI_API_KEY`, photo analysis uses the submitted RGB samples and optional quiz. When configured, the app sends the resized JPEG and quiz answers to OpenAI for classification. `OPENAI_VISION_MODEL` defaults to `gpt-6-luna`. The app stores no photos. Review provider data retention settings before enabling external processing.
- `VISION_DB_PATH` defaults to `.vision.sqlite` locally and `/tmp/color-passport-vision.sqlite` on Vercel. Each warm Vercel instance has its own temporary ledger, so spending caps apply per instance and cannot enforce a deployment-wide limit. For global caps, use a single durable host where all workers share the same writable SQLite database and locking domain. Database errors trigger local analysis.
- The proxy must set the final X-Forwarded-For address or X-Real-IP and strip spoofed values. Requests without either share a local quota.
- The guard reserves estimated spend before every provider request, including failed calls. Each IP can make 5 calls per rolling hour and 10 per rolling day. `VISION_DAILY_CAP_USD` and `VISION_MONTHLY_CAP_USD` can lower the global limits of $0.33 per rolling 24 hours and $10.00 per UTC calendar month. The ledger tracks reservations separately from provider invoices.
- `VISION_COST_PER_CALL_USD` defaults to $0.005 and cannot go lower. The legacy `VISION_ESTIMATED_COST_USD` applies only when the preferred variable is unset. Raise the estimate if you select a more expensive model.

### Cost estimate

For `gpt-6-luna`, the estimate assumes up to 6,144 image patches, a 1.2 multiplier, and up to 1,000 prompt tokens. That gives `ceil(6,144 × 1.2) = 7,373` image tokens and 8,373 total input tokens. The request sets `reasoning_effort` to `none` and caps output at 128 tokens. At $0.10 per million input tokens and $0.50 per million output tokens, the estimated cost is `(8,373 × $0.10 + 128 × $0.50) / 1,000,000 ≈ $0.000901` per call. The $0.005 reservation floor provides about five times that allowance.
