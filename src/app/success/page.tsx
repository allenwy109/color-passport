import { verify } from "@/lib/checkout";
import { Palette, StyleNotes, Bar } from "../palette";
import { Views } from "../views";
import { Download } from "lucide-react";
export const metadata = { robots: { index: false, follow: false } };
export default async function Success({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const params = new URLSearchParams(await searchParams);
  const order = await verify(params);
  if (!order)
    return (
      <article>
        <h1>Session unavailable</h1>
        <p>We could not verify this checkout.</p>
        <a href="/">Return to Tonefolio</a>
      </article>
    );
  const { season: s, focus } = order;
  return (
    <section className="panel paid">
      <Views purchase={s.id} />
      <div className="label">
        Stripe Test Mode · Checkout complete · {s.passportId}
      </div>
      <h1>{s.name}</h1>
      <Bar season={s} />
      <p>{s.summary}</p>
      <a className="primary" href={"/api/report-pdf?" + params}>
        <Download size={19} />
        Download 5-Page 30-Color PDF Report
      </a>
      <h2>Complete palette</h2>
      <Palette season={s} full />
      <h2>Colors to avoid</h2>
      <div className="palette">
        {s.avoidColors.map((c) => (
          <div key={c.hex}>
            <div className="chip" style={{ background: c.hex }} />
            <strong>{c.name}</strong>
            <code>{c.hex}</code>
            <p>{c.reason}</p>Try {c.alternative}
          </div>
        ))}
      </div>
      <h2>Wardrobe guide</h2>
      <p>{s.pairings.join(" / ")}</p>
      {([focus, focus === "menswear" ? "womenswear" : "menswear"] as const).map(
        (m) => (
          <div key={m}>
            <h3>{m === "menswear" ? "Menswear" : "Womenswear & Beauty"}</h3>
            <StyleNotes season={s} mode={m} full />
          </div>
        ),
      )}
    </section>
  );
}
