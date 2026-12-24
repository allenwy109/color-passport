export const EVENTS = [
  "page_view",
  "sample_try",
  "upload_start",
  "free_result_view",
  "share_card_download",
  "pricing_view",
  "checkout_start",
  "purchase_complete",
] as const;
type EventName = (typeof EVENTS)[number];
type Props = Record<string, string | number>;
declare global {
  interface Window {
    __colorPassportEvents?: Props[];
    dataLayer?: Props[];
    posthog?: { capture: (event: string, props: Props) => void };
  }
}

const site = "tonefolio";

async function initPostHog(key: string) {
  const { default: posthog } = await import("posthog-js");
  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
  });
  posthog.register({ site });
  return posthog;
}

let client: ReturnType<typeof initPostHog> | undefined;

async function capture(event: EventName, props: Props) {
  try {
    if (window.posthog) {
      window.posthog.capture(event, props);
      return;
    }
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();
    if (!key) return;
    client ??= initPostHog(key);
    const posthog = await client;
    posthog.capture(event, props);
  } catch {
    // Analytics failures must not interrupt the funnel.
  }
}

export function track(event: EventName, props: Props = {}) {
  if (typeof window === "undefined") return;
  const properties = { ...props, site };
  const entry = { ...properties, event };
  (window.__colorPassportEvents ??= []).push(entry);
  (window.dataLayer ??= []).push(entry);
  void capture(event, properties);
}
