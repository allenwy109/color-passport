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

it("exports and records the entire funnel in memory only", async () => {
  const { EVENTS, track } = await import("../src/lib/telemetry");
  expect(EVENTS).toEqual([
    "page_view", "sample_try", "upload_start", "free_result_view",
    "share_card_download", "share_link_copy", "pricing_view", "checkout_start", "purchase_complete",
  ]);
  EVENTS.forEach((event) => track(event));
  const entries = EVENTS.map((event) => ({ event, site: "tonefolio" }));
  expect(window.__colorPassportEvents).toEqual(entries);
  expect(posthog.capture).not.toHaveBeenCalled();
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

it.each(["yes","no"])("cleans checkout URLs before analytics even with consent %s", async consent => {
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", "fixture");
  const replaceState = vi.fn();
  const location = new URL("https://tonefolio.aiotfy.com/success?session_id=private&season=test&tier=demo&focus=test");
  vi.stubGlobal("window",{location,history:{replaceState},navigator:{},localStorage:{getItem:()=>consent},posthog});
  const {initPostHog,track} = await import("../src/lib/telemetry");
  initPostHog();
  track("purchase_complete");
  expect(replaceState).toHaveBeenCalledWith(undefined,"","/success");
  expect(window.__colorPassportEvents).toBeUndefined();
  expect(posthog.init).not.toHaveBeenCalled();
  expect(posthog.capture).not.toHaveBeenCalled();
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
    expect(posthog.init).not.toHaveBeenCalled()
    posthog.capture.mockClear()
  } else expect(posthog.init).not.toHaveBeenCalled()
  mod.track("sample_try")
  expect(window.__colorPassportEvents).toBeUndefined()
  await vi.dynamicImportSettled()
  expect(posthog.capture).not.toHaveBeenCalled()
})
