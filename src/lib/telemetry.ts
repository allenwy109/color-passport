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
    dataLayer?: Props[];
    posthog?: { capture: (event: string, props: Props) => void };
  }
}

const site = "tonefolio";

async function loadPostHog(key: string) {
  const { default: posthog } = await import("posthog-js");
  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
    person_profiles: "always",
    capture_pageview: true,
    persistence: "localStorage+cookie",
    respect_dnt: false,
    loaded: (client) => client.register({ site }),
  });
  posthog.register({ site });
  return posthog;
}

let client: Promise<Window["posthog"]> | undefined;

export function initPostHog() {
  if (typeof window === "undefined") return;
  if (client) return client;
  if (window.posthog) return Promise.resolve(window.posthog);
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();
  if (!key) return;
  client = loadPostHog(key).catch(() => undefined);
  return client;
}

async function capture(event: EventName, props: Props) {
  try {
    if (window.posthog) {
      window.posthog.capture(event, props);
      return;
    }
    const posthog = await initPostHog();
    posthog?.capture(event, props);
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
