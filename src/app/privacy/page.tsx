import { CONTACT, PRIVACY } from "@/lib/brand";
import { pageMetadata } from "../page-metadata";
import { Breadcrumb } from "../structured-content";

export const dynamic = "force-static";
const title = "Privacy Policy";
export const metadata = pageMetadata(
  title,
  "How Tonefolio handles selfies, quiz answers, analytics and optional report purchases.",
  "/privacy",
);
export default function Privacy() {
  return (
    <article>
      <Breadcrumb title={title} path="/privacy" />
      <div className="label">Tonefolio · Color Passport</div>
      <h1>{title}</h1>
      <p>
        <strong>{PRIVACY}</strong>
      </p>
      <section>
        <h2>Photos and quiz answers</h2>
        <p>
          Your browser resizes and samples your JPEG, PNG or WebP photo (up to 2
          MB). It sends the resized JPEG, skin and hair color statistics and any
          optional 5-question quiz answers to the same-origin endpoint{" "}
          <code>/api/analyze</code>. You can also take the quiz without a photo.
        </p>
        <p>
          Tonefolio processes the photo in memory and deletes it immediately
          after analysis. Successful responses use{" "}
          <code>Cache-Control: no-store</code>. Tonefolio has no photo database
          and saves no image files to persistent storage.
        </p>
        <p>
          When vision analysis is enabled and within usage limits, the endpoint
          sends the resized JPEG and any quiz answers to OpenAI for color
          classification. The deletion statement describes Tonefolio’s own
          handling. OpenAI handles its copy under its own data policies. For
          usage limits, Tonefolio records a hashed IP address, time and cost.
        </p>
      </section>
      <section>
        <h2>Analytics</h2>
        <p>
          PostHog (posthog-js) uses the US host https://us.i.posthog.com for
          pageviews and funnel events such as sample selections, preview views
          and checkout starts. No photos or facial images are sent to PostHog.
        </p>
        <p>
          PostHog stores identifiers in browser local storage and cookies and
          creates person profiles. The settings are{" "}
          <code>{'persistence: "localStorage+cookie"'}</code>,{" "}
          <code>{'person_profiles: "always"'}</code> and{" "}
          <code>capture_pageview: true</code>.
        </p>
      </section>
      <section>
        <h2>Optional report purchase</h2>
        <p>
          Stripe Checkout opens only when you choose to buy the optional paid
          5-page PDF report and click a purchase button. The free preview
          requires no payment.
        </p>
      </section>
      <section>
        <h2>Scope and contact</h2>
        <p>
          Tonefolio offers a starting point for personal color guidance. It does
          not replace in-person draping and is not medical or dermatological
          advice.
        </p>
        <p>
          For privacy questions, email{" "}
          <a href={"mailto:" + CONTACT}>{CONTACT}</a>.
        </p>
      </section>
    </article>
  );
}
