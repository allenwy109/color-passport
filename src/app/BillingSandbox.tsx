"use client";
import { hqEvent } from "./HqControls";
import { useBillingPanel } from "./useBillingPanel";
import { sandboxApi } from "../lib/billingOrigin.mjs";
import { buyerKey, currentReceipt, pollLiveReturn } from "../lib/liveCheckout";
import { useEffect, useRef, useState } from "react";
import { current, projectKey, publish, type Access, type Credentials } from "./billingAccess";

const plans: [string,number,string,number][]=[["early",1500,"Early Bird · one 5-page color report",1],["standard",1900,"Standard · one 5-page color report",1]];
type Order = { workspace_ids:string[];
  id: string; sku: string; status: string; active: boolean; manageable: boolean;
  amount_minor: number; currency: string; created_at: string; paid_until: string | null;
  cancel_at_period_end: boolean;
};

type Props = { product: string; origin: string };

export async function activateWorkspace(
  args: Credentials,
  call: (path: string, args: Credentials) => Promise<{ sku: string; workspace: string }>,
) {
  const matches = () => args.workspace && sessionStorage.getItem(projectKey) === args.workspace;
  if (!matches()) throw Error("Choose the matching season first.");
  const grant = await call("account/activate", args);
  if (!matches() || grant.sku !== args.sku || grant.workspace !== args.workspace)
    throw Error("Invalid access response");
}

const terminalNotices = new Map([
  ["paid", "Payment received. Verify your email to see purchases."],
  ["failed", "Payment failed. Try again."],
  ["refunded", "Payment refunded. Contact support if you have questions."],
  ["expired", "Checkout expired. Try again."],
]);

export function reconcileOrder(key: string, status: string, setNotice: (message: string) => void) {
  if (status === "suspended") {
    setNotice("This order is under review. Please contact support before retrying.");
    return status;
  }
  const notice = terminalNotices.get(status);
  if (!notice) {
    setNotice("Payment pending. Checking again…");
    return "pending";
  }
  sessionStorage.removeItem(key);
  setNotice(notice);
  return status;
}

const returnKey = (product: string) => "billing:return:" + product;

// The Hub redirects to ?billing=return without an order identifier.
export async function checkReturns(
  product: string,
  check: (key: string, saved: string) => Promise<string>,
  signal: AbortSignal,
  suspended: Set<string>,
) {
  const marker = returnKey(product);
  const preferred = sessionStorage.getItem(marker);
  const keys = plans.map(([sku]) => "billing:test:" + product + ":" + sku);
  // Only older checkouts without a recognized marker need a receipt scan.
  const candidates = preferred && keys.includes(preferred) ? [preferred] : keys;
  let pending = false;
  for (const key of candidates) {
    const saved = sessionStorage.getItem(key);
    if (!saved || suspended.has(saved)) continue;
    const status = await check(key, saved);
    if (signal.aborted) return false;
    if (status === "paid") {
      pending = false;
      break;
    }
    if (status === "suspended") suspended.add(saved);
    if (status === "pending") pending = true;
  }
  if (!pending && !signal.aborted && sessionStorage.getItem(marker) === preferred) {
    sessionStorage.removeItem(marker);
    const params = new URLSearchParams(location.search);
    params.delete("billing");
    history.replaceState(history.state, "", location.pathname + (params.size ? "?" + params : "") + location.hash);
  }
  return pending;
}

export default function BillingSandbox({ product, origin, api }: Props & { api: string }) {
  const sandbox = api === sandboxApi;
  const session = useRef(0);
  const [show,setShow]=useState(false);
  const [email,setEmail]=useState("");
  const [code,setCode]=useState("");
  const [sent,setSent]=useState(false);
  const [token,setToken]=useState("");
  const [orders,setOrders]=useState<Order[]>([]);
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);
  const [host,setHost]=useState(false);
  const panel = useBillingPanel(host, show, notice, setShow, setNotice);

  useEffect(()=>{
    setHost(window.location.origin===origin);
    if(new URLSearchParams(location.search).has("billing"))setShow(true);
  },[origin]);
  useEffect(() => {
    if (!host || new URLSearchParams(location.search).get("billing") !== "return") return;
    if (!sandbox) {
      const url = new URL(location.href);
      url.searchParams.delete("billing");
      history.replaceState(history.state, "", url);
      let stopped = false;
      void pollLiveReturn(product, info => call("order-status", info), () => stopped, setNotice)
        .catch(error => { if (!stopped) setNotice(error.message); });
      return () => { stopped = true; };
    }
    const controller = new AbortController();
    const { signal } = controller;
    let timer: ReturnType<typeof setTimeout>;
    const suspended = new Set<string>();
    async function poll(attempt: number) {
      try {
        const pending = await checkReturns(product, (key, saved) => checkOrder(key, saved, signal), signal, suspended);
        if (pending && !signal.aborted) {
          if (attempt < 10) timer = setTimeout(() => poll(attempt + 1), 2000);
          else setNotice("Payment still pending. Refresh purchases later.");
        }
      } catch (error) {
        if (!signal.aborted && error instanceof Error) setNotice(error.message);
      }
    }
    void poll(1);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [host, product]);
  async function openOrder(o: Order, workspace: string) {
    const args = { token, id: o.id, sku: o.sku, workspace };
    await activateWorkspace(args, call);
    const access: Access = {
      ...args,
      async verify() {
        if (current !== access) return false;
        try {
          await activateWorkspace(args, call);
          return current === access;
        } catch {
          if (current === access) {
            publish(null);
            setNotice("Access expired. Refresh purchases or sign in again.");
          }
          return false;
        }
      },
    };
    publish(access);
    setNotice("Workspace active. Return to the workbench.");
    await refresh(token);
  }
  useEffect(()=>{
    if(!token)return;
    const check = () => {
      if (current?.token === token) void current.verify();
    };
    const timer=setInterval(check,30000);
    window.addEventListener("focus",check);
    return ()=>{clearInterval(timer);window.removeEventListener("focus",check);publish(null)};
  },[token]);
  if (!host) return null;
  async function call(path:string, args:Record<string,string>, signal?:AbortSignal){
    const started = session.current;
    const r=await fetch(api+"/v1/"+path,{method:"POST",signal,headers:{"Content-Type":"application/json"},
      body:JSON.stringify({...args,product}),credentials:"omit",referrerPolicy:"no-referrer",redirect:"error"});
    if (r.status === 401) {
      const message = "Please verify your email again.";
      if (started === session.current && !signal?.aborted) {
        reset();
        setNotice(message);
      }
      throw Error(message);
    }
    if (r.status === 404 && path === "order-status") return { status: "pending" };
    if (!r.ok) {
      const failure=await r.json().catch(()=>({}));
      const code=typeof failure?.error==="string"?failure.error:"";
      throw Error(code==="commitment_mismatch"?"This workspace belongs to different material. Activate a new slot or contact support for audited reissue.":code==="manual_reissue_required"?"This historical workspace cannot be restored automatically. Contact support for audited reissue or retirement.":code==="commitment_required"?"Material commitment required to activate this workspace.":r.status === 403
      ? "Check your code or request a new one."
      : "Unable to complete this request. Please try again later.");
    }
    const value=await r.json();
    if (started !== session.current) throw Error("Please verify your email again.");
    if(value.sandbox!==sandbox)throw Error("Invalid billing response.");
    return value;
  }
  async function run(action:()=>Promise<void>){
    setBusy(true);setNotice("");
    try{await action()}catch(e){setNotice(e instanceof Error?e.message:"Please try again.")}finally{setBusy(false)}
  }
  async function checkOrder(key: string, saved: string, signal?: AbortSignal) {
    const { status } = await call("order-status", JSON.parse(saved), signal);
    if (signal?.aborted || sessionStorage.getItem(key) !== saved) return "stale";
    return reconcileOrder(key, status, setNotice);
  }
  async function checkout(pilot:string){
    if (!sandbox) hqEvent("checkout_click");
    if(!token)throw Error("Verify your email before checkout.");
    const key = sandbox ? "billing:test:"+product+":"+pilot : await buyerKey(product, pilot, email);
    const saved = sessionStorage.getItem(key);
    if (saved && await checkOrder(key, saved) !== "pending") return;
    let info = saved && JSON.parse(saved);
    if(!info){
      const bytes=crypto.getRandomValues(new Uint8Array(32));
      info={id:crypto.randomUUID(),sku:pilot,claim:btoa(String.fromCharCode(...bytes)).replaceAll("+","-").replaceAll("/","_").replaceAll("=","")};
      sessionStorage.setItem(key,JSON.stringify(info));
    }
    const data=await call("checkout", sandbox ? { ...info, token } : { ...info, token, email });
    const url=new URL(data.url);
    if(data.id!==info.id||url.origin!=="https://checkout.stripe.com")throw Error("Invalid checkout.");
    if (sandbox) sessionStorage.setItem(returnKey(product), key);
    else sessionStorage.setItem(currentReceipt(product), key);
    if (!sandbox) hqEvent("checkout_open");
    location.assign(url.href);
  }
  async function refresh(key:string){
    const data=await call("account/history",{token:key});
    if(current&&!data.orders.some((o:Order)=>o.id===current?.id&&o.active))publish(null);
    setOrders(data.orders);
  }
  function reset(){
    session.current++;
    publish(null);setOrders([]);setToken("");setSent(false);setCode("");setEmail("");setNotice("");
  }
  return <aside ref={panel} tabIndex={-1} id="billing-account" className="ph-no-capture" data-ph-capture-attribute="false" aria-label={sandbox ? "Sandbox billing" : "Billing"} style={{margin:"20px auto",maxWidth:600,padding:16,color:"#172330",background:"white",border:"1px solid #bbc6d2",borderRadius:12}}>
    <button type="button" aria-expanded={show} onClick={()=>setShow(!show)}>Purchases &amp; subscriptions{sandbox && " · Sandbox"}</button>
    {show&&<div style={{display:"grid",gap:12,paddingTop:12}}>
      {token&&plans.map(([sku,cents,label])=><button key={sku} type="button" disabled={busy} onClick={()=>run(()=>checkout(sku))}>
        {sandbox && "Test "}{label} · US${(cents/100).toFixed(2)} {product==="stocklabel"?"/ month":"once"} + applicable tax
      </button>)}
      {!token?<form style={{display:"grid",gap:8}} onSubmit={e=>{e.preventDefault();void run(async()=>{
        if(!sent){await call("account/request",{email});setSent(true);setNotice(sandbox ? "Check your test mailbox. Codes expire in 10 minutes." : "Check your email. Codes expire in 10 minutes.");return}
        const data=await call("account/verify",{email,code});setCode("");setToken(data.token);await refresh(data.token);
      })}}>
        <p>Verify your email before checkout.</p>
        <label>Purchase email <input type="email" autoComplete="email" required readOnly={sent} value={email} onChange={e=>setEmail(e.target.value)}/></label>
        {sent&&<label>Verification code <input required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{8}" value={code} onChange={e=>setCode(e.target.value)}/></label>}
        <button disabled={busy}>{sent?"Verify email":"Email me a code"}</button>
        {sent&&<button type="button" disabled={busy} onClick={reset}>Start again</button>}
      </form>:<>
        <button type="button" disabled={busy} onClick={()=>run(()=>refresh(token))}>Refresh purchases</button>
        {orders.length===0&&!busy&&!notice&&<p>No purchases found for this product.</p>}
        {orders.map(o=><div key={o.id}>
          <strong>{o.sku} · {o.status}</strong>
          <p>{o.created_at.slice(0,10)} · {o.currency.toUpperCase()} {(o.amount_minor/100).toFixed(2)} before tax · {o.active?"Access active":"Access inactive"}</p>
          {o.paid_until&&<p>{o.cancel_at_period_end?"Ends":"Paid through"} {o.paid_until.slice(0,10)}</p>}
          {o.active&&<div>
            {(o.workspace_ids||[]).map((w,i)=><button type="button" disabled={busy} key={w}
              onClick={()=>run(()=>openOrder(o,w))}>Open {product==="tonefolio"?w:"workspace "+(i+1)}</button>)}
            {plans.filter(([s])=>s===o.sku).map(([, , ,slots])=>!slots||o.workspace_ids.length<slots?
              <button type="button" key={o.id} disabled={busy} onClick={()=>run(async()=>{
                const w=sessionStorage.getItem(projectKey);
                if(!w)throw Error("Choose your season first.");
                if(slots&&!confirm("Use one slot for "+(product==="tonefolio"?w:"a new workspace")+"? Local files are not uploaded or backed up."))return;
                await openOrder(o,w);
              })}>{slots?"Activate new ("+(slots-o.workspace_ids.length)+" left)":"Use this plan"}</button>:null)}
          </div>}
          {o.manageable&&<button type="button" disabled={busy} onClick={()=>run(async()=>{
            const data=await call("account/portal",{token,id:o.id});
            const url=new URL(data.url);
            if(url.origin!=="https://billing.stripe.com")throw Error("Invalid portal.");
            location.assign(url.href);
          })}>Manage subscription</button>}
        </div>)}
        <button type="button" disabled={busy} onClick={()=>run(async()=>{try{await call("account/logout",{token})}finally{reset()}})}>Sign out</button>
      </>}
      <span role="status">{busy?"Working…":notice}</span>
    </div>}
  </aside>;
}
