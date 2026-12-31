import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.doUnmock("react");
  vi.resetModules();
});

it("opens on cancellation and scrolls each rendered return status into view", async () => {
  const status = { scrollIntoView: vi.fn() };
  const account = { querySelector: (selector: string) => selector === '[role="status"]' ? status : null };
  vi.doMock("react", () => ({
    useRef: () => ({ current: account }),
    useEffect: (effect: () => void) => effect(),
  }));
  vi.stubGlobal("window", { addEventListener: vi.fn() });
  const url = new URL("https://example.org/?billing=cancel");
  vi.stubGlobal("location", url);
  vi.stubGlobal("history", { replaceState: vi.fn() });
  const { useBillingPanel } = await import("../src/app/useBillingPanel");
  const open = vi.fn();
  const notify = vi.fn();
  useBillingPanel(true, false, "", open, notify);
  expect(open).toHaveBeenCalledWith(true);
  expect(notify).toHaveBeenCalledWith("Checkout cancelled. You have not been charged.");
  url.search = "?billing=return";
  useBillingPanel(true, true, "Processing", open, notify);
  useBillingPanel(true, true, "Payment received", open, notify);
  expect(status.scrollIntoView).toHaveBeenCalledTimes(2);
});
