import { afterEach, beforeEach, expect, it, vi } from "vitest";

const posthog = vi.hoisted(() => ({
  init: vi.fn(),
  register: vi.fn(),
  capture: vi.fn(),
}));
vi.mock("posthog-js", () => ({ default: posthog }));

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_HQ_ENABLED","true")
  vi.stubEnv("NEXT_PUBLIC_BILLING_SANDBOX","")
  vi.stubGlobal("window",{location:{origin:"https://tonefolio.aiotfy.com"},navigator:{},localStorage:{getItem:()=>"yes"}});
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", undefined);
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_HOST", undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it("exports and records the entire funnel in both browser queues", async () => {
  const { EVENTS, track } = await import("../src/lib/telemetry");
  expect(EVENTS).toEqual([
    "page_view", "sample_try", "upload_start", "free_result_view",
    "share_card_download", "share_link_copy", "pricing_view", "checkout_start", "purchase_complete",
  ]);
  EVENTS.forEach((event) => track(event));
  const entries = EVENTS.map((event) => ({ event, site: "tonefolio" }));
  expect(window.__colorPassportEvents).toEqual(entries);
  expect(window.dataLayer).toEqual(entries);
});

it.each([undefined, "", "  "])("skips PostHog quietly for key %j", async (key) => {
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", key);
  const error = vi.spyOn(console, "error");
  const { initPostHog, track } = await import("../src/lib/telemetry");
  await initPostHog();
  expect(() => track("page_view")).not.toThrow();
  await vi.dynamicImportSettled();
  expect(posthog.init).not.toHaveBeenCalled();
  expect(posthog.capture).not.toHaveBeenCalled();
  expect(error).not.toHaveBeenCalled();
});

it.each([
  [undefined, "https://us.i.posthog.com"],
  ["https://analytics.example.com", "https://analytics.example.com"],
])("initializes on mount without tracking for host %s", async (host, expected) => {
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", "mock");
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_HOST", host);
  const { initPostHog } = await import("../src/lib/telemetry");
  const ready = initPostHog();
  expect(initPostHog()).toBe(ready);
  await ready;
  expect(posthog.init).toHaveBeenCalledExactlyOnceWith("mock", {
    api_host: expected,
    person_profiles: "never",
    persistence: "memory",
    respect_dnt: true,
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: false,
    disable_surveys: true,
    disable_session_recording: true,
    request_batching: false,
    before_send: expect.any(Function),
    loaded: expect.any(Function),
  });
  expect(posthog.register).toHaveBeenCalledExactlyOnceWith({ site: "tonefolio" });
  const register = vi.fn();
  posthog.init.mock.calls[0][1].loaded({ register });
  expect(register).toHaveBeenCalledExactlyOnceWith({ site: "tonefolio" });
  expect(posthog.capture).not.toHaveBeenCalled();
});

it("shares pending initialization across all funnel events", async () => {
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", "mock");
  const { EVENTS, initPostHog, track } = await import("../src/lib/telemetry");
  const ready = initPostHog();
  EVENTS.forEach((event) => track(event, { site: "other" }));
  await ready;
  expect(posthog.init).toHaveBeenCalledTimes(1);
  expect(posthog.register).toHaveBeenCalledBefore(posthog.capture);
  expect(posthog.capture.mock.calls).toEqual(
    EVENTS.map((event) => [event, { site: "tonefolio" }]),
  );
});

it("forwards properties to an existing browser client", async () => {
  const capture = vi.fn();
  window.posthog = { capture };
  const { track } = await import("../src/lib/telemetry");
  track("page_view", { path: "/", site: "other" });
  expect(capture).toHaveBeenCalledExactlyOnceWith("page_view", {
    path: "/", site: "tonefolio",
  });
});

it("skips configured analytics on the server", async () => {
  vi.stubGlobal("window", undefined);
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", "mock");
  const { track } = await import("../src/lib/telemetry");
  track("page_view");
  await vi.dynamicImportSettled();
  expect(posthog.init).not.toHaveBeenCalled();
});

it.each(["unset","declined","gpc","dnt","sandbox","wrong origin","withdrawn"])("stops legacy analytics: %s", async mode=>{
  vi.stubEnv("NEXT_PUBLIC_HQ_ENABLED","true")
  vi.stubEnv("NEXT_PUBLIC_BILLING_SANDBOX",mode==="sandbox"?"https://sandbox.invalid":"")
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY","fixture")
  let consent=mode==="unset"?null:mode==="declined"?"no":"yes"
  vi.stubGlobal("window",{location:{origin:mode==="wrong origin"?"https://example.invalid":"https://tonefolio.aiotfy.com"},navigator:{doNotTrack:mode==="dnt"?"1":"0",globalPrivacyControl:mode==="gpc"},localStorage:{getItem:()=>consent}})
  const mod=await import("../src/lib/telemetry")
  await mod.initPostHog()
  if(mode==="withdrawn"){
    consent="no"
    expect(posthog.init.mock.calls[0][1].before_send({properties:{}})).toBeNull()
    posthog.capture.mockClear()
  } else expect(posthog.init).not.toHaveBeenCalled()
  mod.track("sample_try")
  await vi.dynamicImportSettled()
  expect(posthog.capture).not.toHaveBeenCalled()
})
