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
export function track(event: EventName, props: Props = {}) {
  if (typeof window === "undefined") return;
  const entry = { ...props, event };
  (window.__colorPassportEvents ??= []).push(entry);
  (window.dataLayer ??= []).push(entry);
  try {
    window.posthog?.capture(event, props);
  } catch {}
}
