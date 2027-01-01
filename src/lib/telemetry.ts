// Keep diagnostic events in memory. Never invoke a preloaded SDK or its retry queue.
function permitted(): boolean {
  try {
    return (
      typeof window !== "undefined" &&
      process.env.NEXT_PUBLIC_HQ_ENABLED === "true" &&
      !process.env.NEXT_PUBLIC_BILLING_SANDBOX &&
  process.env.NEXT_PUBLIC_BILLING_ORIGIN !== "https://billing-sandbox.aiotfy.com" &&
      window.location.origin === "https://tonefolio.aiotfy.com" &&
      window.navigator.doNotTrack !== "1" &&
      !(window.navigator as Navigator & { globalPrivacyControl?: boolean })
        .globalPrivacyControl &&
      window.localStorage.getItem("aiotfy:hq:consent") === "yes"
    );
  } catch {
    return false;
  }
}
export const EVENTS = [
  "page_view",
  "sample_try",
  "upload_start",
  "free_result_view",
  "share_card_download",
  "share_link_copy",
  "pricing_view",
  "checkout_start",
  "purchase_complete",
] as const;
type EventName = (typeof EVENTS)[number];
type Props = Record<string, string | number>;
declare global {
  interface Window {
    __colorPassportEvents?: Props[];
    posthog?: { capture: (event: string, props: Props) => void };
  }
}

const site = "tonefolio";

// Retain the legacy initialization entry point for existing callers. The server
// has already verified the request and rendered the report download link.
export function initPostHog() {
  if (typeof window === "undefined" || !window.location.search) return;
  const url = new URL(window.location.href);
  if (url.pathname === "/success" || url.pathname === "/success/") {
    url.search = "";
  } else {
    for (const key of [
      "session_id",
      "checkout_session_id",
      "payment_intent",
      "payment_intent_client_secret",
    ])
      url.searchParams.delete(key);
  }
  if (url.href !== window.location.href)
    window.history.replaceState(
      window.history.state,
      "",
      url.pathname + url.search + url.hash,
    );
}

export function track(event: EventName, props: Props = {}) {
  if (!permitted() || window.location.pathname?.startsWith("/success")) return;
  (window.__colorPassportEvents ??= []).push({ ...props, site, event });
}
