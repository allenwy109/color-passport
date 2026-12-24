import { it, expect, vi } from "vitest";
import { EVENTS, track } from "../src/lib/telemetry";
it("records the entire funnel", () => {
  const capture = vi.fn();
  vi.stubGlobal("window", { posthog: { capture } });
  try {
    expect(EVENTS).toEqual(
      "page_view sample_try upload_start free_result_view share_card_download pricing_view checkout_start purchase_complete".split(
        " ",
      ),
    );
    EVENTS.forEach((e) => track(e));
    for (const records of [window.dataLayer, window.__colorPassportEvents])
      expect(records?.map((r) => r.event)).toEqual(EVENTS);
    expect(capture.mock.calls.map((c) => c[0])).toEqual(EVENTS);
  } finally {
    vi.unstubAllGlobals();
  }
});
