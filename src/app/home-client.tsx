"use client";
import { billingOrigin, sandboxApi } from "@/lib/billingOrigin.mjs";
import {hqEvent} from "../app/HqControls";
import Image from "next/image";
import {useAccess} from "../app/BillingAccount";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Upload,
  ShieldCheck,
  ChevronDown,
  Download,
  Check,
  ScanFace,
} from "lucide-react";
import {
  findSeason,
  SAMPLE_PROFILES,
  type Season,
  type Mode,
} from "@/lib/color-seasons";
import { PRIVACY, SITE } from "@/lib/brand";
import { questions } from "@/lib/vision/deterministic";
import { preparePhoto } from "@/lib/photo";
import { funnel, type ResultSource } from "@/lib/funnel";
import { track } from "@/lib/telemetry";
import { copyTextWithFallback, downloadCard } from "@/lib/share";
import { Bar, Palette, StyleNotes } from "./palette";

export default function HomeClient() {
  const [pdfError,setPdfError]=useState("");
  const [season, setSeason] = useState<Season>();
  const access = useAccess(season?.id);
  const [mode, setMode] = useState<Mode>("womenswear");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [local, setLocal] = useState(false);
  const [quiz, setQuiz] = useState(false);
  const [answers, setAnswers] = useState<string[]>([]);
  const [photo, setPhoto] = useState<File>();
  const input = useRef<HTMLInputElement>(null);
  const complete = questions.every((_, i) => answers[i]);
  function show(
    s: Season,
    focus: Mode,
    source: ResultSource,
    degraded = false,
  ) {
    setPhoto(undefined);
    setSeason(s); hqEvent(source==='sample'?'sample':'import'); hqEvent('result');
    setMode(focus);
    setLocal(degraded);
    setError("");
    funnel.result(s.id, focus, source);
    requestAnimationFrame(() => {
      const panel = document.getElementById("passport");
      panel?.focus({ preventScroll: true });
      panel?.scrollIntoView({ block: "start" });
    });
  }
  async function analyze(file?: File) {
    setBusy(true);
    setError("");
    try {
      if (file) track("upload_start");
      const body = {
        ...(file ? await preparePhoto(file) : {}),
        quiz: quiz && complete ? answers : undefined,
        mode,
      };
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      const s = findSeason(data.seasonId);
      if (!res.ok || !s) throw Error();
      const source = file ? (body.quiz ? "photo_and_quiz" : "photo") : "quiz";
      show(s, mode, source, data.degraded);
    } catch {
      setError(
        "Could not read the result. Try a JPEG, PNG or WebP, or take the quiz.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {process.env.NEXT_PUBLIC_BILLING_ORIGIN && access && <div role="status" style={{padding:12,background:"#e8f7ee",color:"#153e29"}}>{process.env.NEXT_PUBLIC_BILLING_ORIGIN === sandboxApi && "Sandbox · "}{access.sku} active <button type="button" onClick={async()=>{
      setPdfError("");
      try{
        if (!(await access.verify())) return;
        const r=await fetch("/api/report-pdf",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(access)});
        if(!r.ok||r.headers.get("content-type")!=="application/pdf")throw Error();
        const a=document.createElement("a");a.href=URL.createObjectURL(await r.blob());
        a.download="tonefolio-"+access.workspace+".pdf";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      }catch{setPdfError("Report unavailable. Verify your purchase again.")}
    }}>Download {access.workspace} · 5-page PDF</button>{pdfError}</div>}
      <div className="hero" id="start">
        <div className="intro">
          <div className="label kicker">
            <span className="bar">
              {[
                "#D78C71",
                "#BA5539",
                "#E3AC44",
                "#80844B",
                "#347072",
                "#263F56",
              ].map((color) => (
                <i key={color} style={{ background: color }} />
              ))}
            </span>
            12-Season Color Analysis
          </div>
          <h1>
            Find your
            <br />
            color season<span>.</span>
          </h1>
          <p className="lede">
            Find your undertone and six signature colors for free. Center your
            face in daylight or take the quiz.
          </p>
          <div className="panel upload">
            <input
              ref={input}
              hidden
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) {
                  setError("");
                  if (
                    file.size > 2 * 1024 * 1024 ||
                    !["image/jpeg", "image/png", "image/webp"].includes(
                      file.type,
                    )
                  ) {
                    setPhoto(undefined);
                    setError("Choose a JPEG, PNG or WebP photo up to 2 MB.");
                    return;
                  }
                  if (quiz) setPhoto(file);
                  else void analyze(file);
                }
              }}
            />
            <button
              className="primary"
              disabled={busy}
              onClick={() => input.current?.click()}
            >
              <Upload size={19} />
              {busy
                ? "Reading colors..."
                : photo
                  ? "Replace selfie"
                  : "Upload a selfie"}
              <ArrowRight size={19} />
            </button>
            <div className="privacy">
              <ShieldCheck size={16} />
              {PRIVACY}
            </div>
            <button
              className="quiz row"
              disabled={busy}
              aria-expanded={quiz}
              onClick={() => {
                setQuiz(!quiz);
                setPhoto(undefined);
              }}
            >
              <ScanFace size={19} />
              Take the 5-question quiz
              <ChevronDown size={18} />
            </button>
            {quiz && (
              <div className="questions">
                <p>Use the quiz alone or add a selfie above.</p>
                {questions.map(([q, ...choices], i) => (
                  <fieldset key={q} disabled={busy}>
                    <legend>
                      {i + 1}. {q}
                    </legend>
                    {choices.map((c) => (
                      <button
                        key={c}
                        aria-pressed={answers[i] === c}
                        onClick={() => {
                          const next = [...answers];
                          next[i] = c;
                          setAnswers(next);
                        }}
                      >
                        {c}
                      </button>
                    ))}
                  </fieldset>
                ))}
                {photo && (
                  <button className="text" onClick={() => setPhoto(undefined)}>
                    Remove attached selfie
                  </button>
                )}
                <button
                  disabled={!complete || busy}
                  className="primary"
                  onClick={() => analyze(photo)}
                >
                  See my season{photo ? " with selfie" : ""}
                </button>
              </div>
            )}
            {error && <p role="alert">{error}</p>}
          </div>
          <a className="tip" href="#pricing">
            One-time $15 Early Bird / $19 Standard. No subscription.
          </a>
        </div>
        <div className="samples">
          <div className="row sampleHead">
            <span className="label">Sample passports</span>
            <small>Select a profile to preview</small>
          </div>
          <div className="profiles">
            {SAMPLE_PROFILES.map((p, i) => {
              const s = findSeason(p.seasonId)!;
              return (
                <button
                  className="profile panel"
                  key={s.id}
                  disabled={busy}
                  aria-label={
                    "Try Sample " +
                    (i + 1) +
                    ": " +
                    (i ? "Menswear" : "Olive / Asian") +
                    " (" +
                    s.name +
                    ")"
                  }
                  onClick={() => {
                    funnel.sample(s.id, p.mode);
                    show(s, p.mode, "sample");
                  }}
                >
                  <div className="row serial">
                    <code>{s.passportId}</code>
                    <span className="stamp" aria-hidden="true" />
                  </div>
                  <Image
                    priority
                    src={i ? "/winter.png" : "/autumn.png"}
                    width={480}
                    height={540}
                    sizes="(max-width:760px) 45vw, 260px"
                    alt=""
                  />
                  <Bar season={s} />
                  <div className="caption">
                    <small>{i ? "Menswear" : "Olive / Asian"}</small>
                    <h2>{s.name}</h2>
                  </div>
                  <div className="row try">
                    Try Sample {i + 1}
                    <ArrowUpRight size={19} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      {season && (
        <section className="panel result" id="passport" tabIndex={-1}>
          <Bar season={season} />
          <div className="inside">
            <div className="row label">
              <span>Free preview {local ? " / Rule-based analysis" : ""}</span>
              <code>{season.passportId}</code>
            </div>
            <h2>{season.name}</h2>
            <SharePrompt key={season.id} season={season} />
            <p>{season.summary}</p>
            <div className="diagnostics">
              {["Undertone", "Value", "Chroma"].map((k, i) => (
                <div key={k}>
                  {k}
                  <code>
                    {
                      [season.undertone, season.depthLevel, season.chromaLevel][
                        i
                      ]
                    }
                  </code>
                </div>
              ))}
            </div>
            <p>{season.oliveNote}</p>
            <Palette season={season} />
            <div className="tabs">
              {(["womenswear", "menswear"] as const).map((m) => (
                <button
                  key={m}
                  aria-pressed={mode === m}
                  onClick={() => setMode(m)}
                >
                  {m}
                </button>
              ))}
            </div>
            <StyleNotes season={season} mode={mode} />
            <div className="actions">
              <a className="primary" href="#pricing">
                Unlock Full 5-Page PDF ($15 / $19) <ArrowRight size={18} />
              </a>
              <button
                className="secondary"
                onClick={async()=>{await downloadCard(season);hqEvent('export')}}
              >
                <Download size={18} /> Download 9:16 Share Card (PNG)
              </button>
            </div>
          </div>
        </section>
      )}
      <Pricing season={season} focus={mode} />
    </>
  );
}
function SharePrompt({ season }: { season: Season }) {
  const [feedback, setFeedback] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const url = new URL("/", SITE).href;
  async function copyLink() {
    const copied = await copyTextWithFallback(url);
    window.clearTimeout(timer.current);
    if (copied) {
      track("share_link_copy");
      setFeedback("copied");
      timer.current = window.setTimeout(() => setFeedback("idle"), 2000);
    } else {
      setFeedback("failed");
    }
  }

  return (
    <div className="sharePrompt">
      <h3>Save &amp; Share Your Color Passport Card</h3>
      <div className="actions">
        <button className="primary" onClick={async()=>{await downloadCard(season);hqEvent('export')}}>
          <Download size={18} /> Download PNG
        </button>
        <button
          className={feedback === "copied" ? "secondary copied" : "secondary"}
          onClick={copyLink}
        >
          {feedback === "copied" ? (
            <>
              <Check size={16} /> Copied
            </>
          ) : (
            "Copy Link"
          )}
        </button>
      </div>
      <small role="status">
        {feedback === "failed"
          ? "Could not copy. Select this link to copy manually: " + url
          : feedback === "copied"
            ? "Link copied to clipboard."
            : "The link opens the free test. Share the PNG to show your colors."}
      </small>
    </div>
  );
}

function Pricing({ season, focus }: { season?: Season; focus: Mode }) {
  const [status, setStatus] = useState("");
  const ref = useRef<HTMLElement>(null);
  const seasonRef = useRef(season);
  const viewedRef = useRef(false);
  useEffect(() => {
    seasonRef.current = season;
  }, [season]);
  useEffect(() => {
    setStatus("");
  }, [season?.id]);
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !viewedRef.current) {
        viewedRef.current = true;
        funnel.pricing(seasonRef.current?.id);
        observer.disconnect();
      }
    });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  const hub = billingOrigin(process.env.NEXT_PUBLIC_BILLING_ORIGIN);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!hub) return;
    const observer = new MutationObserver(checkPanel);
    function checkPanel() {
      if (document.getElementById("billing-account")) {
        setReady(true);
        observer.disconnect();
      }
    }
    observer.observe(document.body, { childList: true, subtree: true });
    checkPanel();
    return () => observer.disconnect();
  }, [hub]);
  function checkout(tier: "early-bird" | "standard") {
    const account = hub && document.getElementById("billing-account");
    if (!account) return;
    if (!season) {
      setStatus(
        "Choose a sample, upload a selfie, or take the quiz to select your report.",
      );
      return;
    }
    funnel.checkout(tier, season.id, focus);
    account.querySelector<HTMLButtonElement>('button[aria-expanded="false"]')?.click();
    account.focus({ preventScroll: true });
    if (account.querySelector('button[aria-expanded="true"]')) account.scrollIntoView({ block: "center" });
    setStatus(hub === sandboxApi ? "Select your test price in Purchases & subscriptions." : "Select your price in Purchases & subscriptions.");
  }
  return (
    <section ref={ref} id="pricing">
      <div className="row pricingTitle">
        <h2>Free Preview vs. Full Color Passport</h2>
        <p>One-time $15 Early Bird / $19 Standard. No subscription.</p>
      </div>
      <div className="plans panel">
        <div>
          <div className="label">Free preview</div>
          <h3>6 signature colors</h3>
          <p>
            <Check />
            Season and undertone profile
          </p>
          <p>
            <Check />
            Wardrobe notes
          </p>
          <p>
            <Check />
            9:16 share card PNG
          </p>
          <a href={season ? "#passport" : "#start"}>
            {season ? "View your passport" : "Start for free"}{" "}
            <ArrowRight size={16} />
          </a>
        </div>
        <div>
          <div className="label">
            Full report {season ? " / " + season.name : ""}
          </div>
          <h3>5-page PDF</h3>
          <p>
            <Check />
            Complete 30-color palette and pairings
          </p>
          <p>
            <Check />6 colors to avoid with swaps
          </p>
          <p>
            <Check />
            Metals, hair and makeup guidance
          </p>
          <p>
            <Check />
            Menswear guidance
          </p>
          <p>
            <Check />
            Pocket shopping card
          </p>
          <div className="actions">
            {(["early-bird", "standard"] as const).map((tier, i) => (
              <button
                key={tier}
                aria-describedby="test-label"
                className={i ? "secondary" : "primary"}
                disabled={!hub || !ready}
                onClick={() => checkout(tier)}
              >
                {i ? "Standard" : "Early Bird"} <code>{i ? "$19" : "$15"}</code>
              </button>
            ))}
          </div>
          <small id="test-label">{!hub ? "Checkout unavailable" : !ready ? "Loading checkout…" : hub !== sandboxApi ? "One-time payment" : "Stripe Test Mode · One-time payment"}</small>
          {status && (
            <p role="status">
              {!season ? <a href="#start">{status}</a> : status}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
