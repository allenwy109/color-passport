// Check at collection, after asynchronous SDK loading and again before sending.
function permitted(): boolean {
  try {
    return typeof window !== "undefined" &&
      process.env.NEXT_PUBLIC_HQ_ENABLED === "true" &&
      !process.env.NEXT_PUBLIC_BILLING_SANDBOX &&
      window.location.origin === "https://tonefolio.aiotfy.com" &&
      window.navigator.doNotTrack !== "1" &&
      !(window.navigator as Navigator & {globalPrivacyControl?:boolean}).globalPrivacyControl &&
      window.localStorage.getItem("aiotfy:hq:consent") === "yes";
  } catch { return false; }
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
    dataLayer?: Props[];
    posthog?: { capture: (event: string, props: Props) => void };
  }
}

const site = "tonefolio";

async function loadPostHog(key: string) {
  const { default: posthog } = await import("posthog-js");
  if (!permitted()) return;
  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
    person_profiles: "never",
    persistence: "memory",
    respect_dnt: true,
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: false,
    disable_surveys: true,
    disable_session_recording: true,
    request_batching: false,
    before_send: event => permitted() ? event : null,
    loaded: (client) => client.register({ site }),
  });
  posthog.register({ site });
  return posthog;
}

let client: Promise<Window["posthog"]> | undefined;

export function initPostHog() {
  if (!permitted()) return;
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
    if (permitted()) posthog?.capture(event, props);
  } catch {
    // Analytics failures must not interrupt the funnel.
  }
}

export function track(event: EventName, props: Props = {}) {
  if (!permitted()) return;
  const properties = { ...props, site };
  const entry = { ...properties, event };
  (window.__colorPassportEvents ??= []).push(entry);
  (window.dataLayer ??= []).push(entry);
  void capture(event, properties);
}
