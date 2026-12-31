import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { activateWorkspace, checkReturns, reconcileOrder } from "@/app/BillingSandbox";
import { POST as checkout } from "@/app/api/checkout/route";
import { GET, POST } from "@/app/api/report-pdf/route";
import { billingSandboxOrigin } from "@/lib/billing-sandbox";
import { verify } from "@/lib/checkout";

const sandbox = "https://billing-sandbox.aiotfy.com";
const site = "https://tonefolio.aiotfy.com";
const order = { season: "warm-autumn", tier: "standard", focus: "menswear" };
const grant = { workspace: order.season, sku: "standard", token: "test", id: "order" };
const cookie = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({ cookies: async () => ({ get: cookie }) }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function post(path: string, body: object) {
  return new Request(site + path, {
    method: "POST",
    headers: { Origin: site, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

it("disables legacy checkout and rejects even a matching demo receipt in sandbox", async () => {
  vi.stubEnv("STRIPE_SECRET_KEY", undefined);
  vi.stubEnv("NEXT_PUBLIC_BILLING_ORIGIN", undefined);
  const params = new URLSearchParams({ ...order, mode: "test", session_id: "cs_test_demo_existing" });
  cookie.mockReturnValue({ value: [params.get("session_id"), order.season, order.tier, order.focus].join(".") });
  expect(await verify(params)).toBeTruthy();

  vi.stubEnv("NEXT_PUBLIC_BILLING_ORIGIN", sandbox);
  const blocked = await checkout(post("/api/checkout", order));
  expect(blocked.status).toBe(403);
  expect(blocked.headers.has("set-cookie")).toBe(false);
  expect(await blocked.text()).not.toContain("cs_test_demo_");
  expect(await verify(params)).toBeNull();
  expect((await GET(new Request(site + "/api/report-pdf?" + params))).status).toBe(403);
});

it.each([
  undefined, "http://billing-sandbox.aiotfy.com", "https://other.aiotfy.com",
  "https://sub.billing-sandbox.aiotfy.com", sandbox + ".example.org",
  sandbox + "/", sandbox + ":443", sandbox + "@example.org",
])("never sends credentials to %s", async (origin) => {
  vi.stubEnv("NEXT_PUBLIC_BILLING_ORIGIN", origin);
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  expect(billingSandboxOrigin()).toBeNull();
  expect((await POST(post("/api/report-pdf", grant))).status).toBe(403);
  expect(fetch).not.toHaveBeenCalled();
});

it.each([sandbox, "https://billing.aiotfy.com"])("authorizes a PDF through %s", async api => {
  vi.stubEnv("NEXT_PUBLIC_BILLING_ORIGIN", api);
  const fetch = vi.fn().mockResolvedValue(Response.json({ ...grant, sandbox: api === sandbox }));
  vi.stubGlobal("fetch", fetch);
  const response = await POST(post("/api/report-pdf", grant));
  expect(fetch).toHaveBeenCalledWith(api + "/v1/account/activate",
    expect.objectContaining({ method: "POST", redirect: "error" }));
  expect(response.headers.get("content-type")).toBe("application/pdf");
});

it("uses the shared origin check and excludes the account root from capture", () => {
  const source = readFileSync("src/app/BillingAccount.tsx", "utf8");
  expect(source).toContain("billingSandboxOrigin()");
  const root = readFileSync("src/app/BillingSandbox.tsx", "utf8").match(/<aside\b[^>]+>/)?.[0];
  expect(root).toContain('className="ph-no-capture"');
  expect(root).toContain('data-ph-capture-attribute="false"');
});

it.each([null, "cool-winter"])("blocks activation before contacting the Hub for local season %s", async season => {
  vi.stubGlobal("sessionStorage", { getItem: () => season });
  const call = vi.fn();
  await expect(activateWorkspace(grant, call)).rejects.toThrow("matching season");
  expect(call).not.toHaveBeenCalled();
});

it("checks the local season again after the Hub responds", async () => {
  const getItem = vi.fn().mockReturnValue(grant.workspace);
  vi.stubGlobal("sessionStorage", { getItem });
  const call = vi.fn().mockResolvedValue(grant);
  await activateWorkspace(grant, call);
  expect(call).toHaveBeenCalledWith("account/activate", grant);
  expect(getItem).toHaveBeenCalledWith("aiotfy-billing-project");

  getItem.mockReturnValueOnce(grant.workspace).mockReturnValue("cool-winter");
  await expect(activateWorkspace(grant, call)).rejects.toThrow("Invalid access");
});

it.each([{ sku: "early" }, { workspace: "cool-winter" }])("rejects mismatched grants %o", async change => {
  vi.stubGlobal("sessionStorage", { getItem: () => grant.workspace });
  await expect(activateWorkspace(grant, async () => ({ ...grant, ...change })))
    .rejects.toThrow("Invalid access");
});

it("prompts for email verification and gates sandbox plans on the account token", () => {
  const source = readFileSync("src/app/BillingSandbox.tsx", "utf8");
  expect(source).toMatch(/\{token\s*&&\s*plans\.map/);
  expect(source).toMatch(/!token\s*\?\s*<form[^]*?Verify your email before checkout\./);
});

it("adds the current token only to checkout and keeps order-status claim-based", () => {
  const source = readFileSync("src/app/BillingSandbox.tsx", "utf8");
  const flow = source.slice(source.indexOf("async function checkOrder"), source.indexOf("async function refresh"));
  expect(flow).toContain('call("checkout", sandbox ? { ...info, token } : { ...info, token, email })');
  expect(flow).toContain('call("order-status", JSON.parse(saved), signal)');
  expect(flow).toMatch(/info\s*=\s*\{[^}]+\}/);
  expect(flow.match(/info\s*=\s*\{[^}]+\}/)?.[0]).not.toContain("token");
});

it("stops checkout and retains a suspended receipt for review", () => {
  const removeItem = vi.fn();
  vi.stubGlobal("sessionStorage", { removeItem });
  const notice = vi.fn();
  expect(reconcileOrder("saved", "suspended", notice)).toBe("suspended");
  expect(notice).toHaveBeenCalledWith(expect.stringMatching(/under review/));
  expect(removeItem).not.toHaveBeenCalled();
});

const notices = {
  paid: /Payment received/,
  pending: /Payment pending/,
  failed: /Payment failed/,
  refunded: /Payment refunded.*Contact support/,
  suspended: /under review/,
};
const statuses = Object.keys(notices) as (keyof typeof notices)[];
it.each(statuses.flatMap(early => statuses.map(standard => ({ early, standard }))))(
  "scans unmarked returns with early=$early and standard=$standard", async ({ early, standard }) => {
  const prefix = "billing:test:tonefolio:";
  const data = new Map([[prefix + "early", "early"], [prefix + "standard", "standard"]]);
  const replaceState = vi.fn();
  vi.stubGlobal("history", { replaceState, state: null });
  vi.stubGlobal("location", { pathname: "/", search: "?billing=return&keep=1", hash: "#report" });
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    removeItem: (key: string) => data.delete(key),
  });
  const notice = vi.fn();
  const checked: string[] = [];
  const pending = await checkReturns("tonefolio", async (key, saved) => {
    checked.push(saved);
    return reconcileOrder(key, saved === "early" ? early : standard, notice);
  }, new AbortController().signal, new Set());
  const paid = early === "paid" || standard === "paid";
  const retry = !paid && (early === "pending" || standard === "pending");
  expect(pending).toBe(retry);
  expect(checked).toEqual(early === "paid" ? ["early"] : ["early", "standard"]);
  expect(notice).toHaveBeenLastCalledWith(expect.stringMatching(notices[paid ? "paid" : standard]));
  for (const sku of checked) {
    const status = sku === "early" ? early : standard;
    if (status === "refunded") {
      expect(notice).toHaveBeenCalledWith(expect.stringMatching(notices.refunded));
      expect(data.has(prefix + sku)).toBe(false);
    }
  }
  if (early === "suspended") expect(data.get(prefix + "early")).toBe("early");
  if (retry) expect(replaceState).not.toHaveBeenCalled();
  else expect(replaceState).toHaveBeenCalledWith(null, "", "/?keep=1#report");
});

const returns = (["early", "standard"] as const).flatMap(marker =>
  statuses.flatMap(early => statuses.map(standard => ({ marker, early, standard }))),
);

it.each(returns)("returns $marker with early=$early and standard=$standard", async row => {
  const prefix = "billing:test:tonefolio:";
  const marker = "billing:return:tonefolio";
  const target = prefix + row.marker;
  const other = row.marker === "early" ? "standard" : "early";
  const data = new Map([[prefix + "early", "early"], [prefix + "standard", "standard"], [marker, target]]);
  const replaceState = vi.fn();
  vi.stubGlobal("history", { replaceState, state: null });
  vi.stubGlobal("location", { pathname: "/", search: "?billing=return&keep=1", hash: "#report" });
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    removeItem: (key: string) => data.delete(key),
  });
  const notice = vi.fn();
  const suspended = new Set<string>();
  const poll = (current = row[row.marker]) => checkReturns("tonefolio", async (key, saved) => {
    expect(key).toBe(target);
    expect(saved).toBe(row.marker);
    return reconcileOrder(key, current, notice);
  }, new AbortController().signal, suspended);
  const status = row[row.marker];
  expect(await poll()).toBe(status === "pending");
  expect(notice).toHaveBeenLastCalledWith(expect.stringMatching(notices[status]));
  expect(data.has(target)).toBe(status === "pending" || status === "suspended");
  if (status === "pending") {
    expect(data.get(marker)).toBe(target);
    expect(replaceState).not.toHaveBeenCalled();
    expect(await poll("paid")).toBe(false);
    expect(notice).toHaveBeenLastCalledWith(expect.stringMatching(notices.paid));
    expect(data.has(target)).toBe(false);
  }
  expect(data.get(prefix + other)).toBe(other);
  expect(data.has(marker)).toBe(false);
  expect(replaceState).toHaveBeenCalledWith(null, "", "/?keep=1#report");
});

it.each([
  ["development", undefined], ["development", "https://other.aiotfy.com"],
  ["production", ""], ["production", "https://other.aiotfy.com"],
] as const)("disables %s checkout with Hub %s", async (env, origin) => {
  vi.stubEnv("NODE_ENV", env);
  vi.stubEnv("NEXT_PUBLIC_BILLING_ORIGIN", origin);
  vi.stubEnv("STRIPE_SECRET_KEY", undefined);
  const response = await checkout(post("/api/checkout", order));
  expect(response.status).toBe(403);
  expect(response.headers.has("set-cookie")).toBe(false);
  expect(await response.json()).toEqual({ error: "Checkout unavailable" });
});
