# Tonefolio · Color Passport

Use Node 24 and npm. Run `npm run dev` for development. Run `npm run typecheck`, `npm test`, and `npm run build` before starting the production server with `npm start`.

The Latin DM Sans and DM Mono files in `fonts/` are from Fontsource with their licenses. Next's Google Fonts loader reads the pinned files through its response cache for offline builds.

## Configuration

- Set `NEXT_PUBLIC_SITE_URL` to the public origin before building. It defaults to https://color-passport.vercel.app. Use http://localhost:3000 for local Stripe return URLs.
- With no `STRIPE_SECRET_KEY`, checkout returns a browser-bound demo session valid for one day. Use a Stripe test secret for hosted checkout. Only the latest demo session in each browser remains active.
- With no `GEMINI_API_KEY`, photo analysis uses the submitted RGB samples and optional quiz. When configured, the app sends the resized JPEG to Gemini for classification. The app stores no photos. Review provider data retention settings before enabling external processing.
- Use a persistent writable `VISION_DB_PATH` (default `.vision.sqlite`). All workers must share the same SQLite database and locking domain. Use a single durable host for paid vision. Isolated serverless filesystems cannot enforce shared spending limits. Database errors trigger local analysis.
- The proxy must set the final X-Forwarded-For address or X-Real-IP and strip spoofed values. Requests without either share a local quota.
- The guard reserves estimated spend before every provider request, including failed calls. `VISION_ESTIMATED_COST_USD` defaults to a minimum of 0.0015. Set it to a conservative upper bound for your provider pricing. `VISION_DAILY_CAP_USD` and `VISION_MONTHLY_CAP_USD` can lower the rolling 24-hour and UTC calendar month limits of $0.33 and $10.00. The ledger measures reservations, not invoices.
