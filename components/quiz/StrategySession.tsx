"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  NOT_SURE,
  followUps,
  serviceOptions,
  budgetOptions,
  revenueOptions,
  timelineOptions,
} from "@/lib/quiz/strategy-session";
import { track } from "@/lib/analytics";
import { contactEmail } from "@/lib/contact-email";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STEP_IDS = [
  "name",
  "email",
  "website",
  "services",
  "details",
  "budget",
  "current_revenue",
  "target_revenue",
  "obstacle",
  "timeline",
] as const;
type StepId = (typeof STEP_IDS)[number];

type Values = {
  name: string;
  email: string;
  phone: string;
  website: string;
  services: string[];
  /** Follow-up answers, keyed by service */
  details: Record<string, string>;
  budget: string;
  current_revenue: string;
  target_revenue: string;
  obstacle: string;
  timeline: string;
  _hp: string;
};

const initialValues: Values = {
  name: "",
  email: "",
  phone: "",
  website: "",
  services: [],
  details: {},
  budget: "",
  current_revenue: "",
  target_revenue: "",
  obstacle: "",
  timeline: "",
  _hp: "",
};

// Optional and lenient: any common way of writing a number, 8 to 15 digits
const phoneOk = (v: string) =>
  !v.trim() || (/^[\d\s()+.-]{1,30}$/.test(v.trim()) && /^\d{8,15}$/.test(v.replace(/\D/g, "")));

const labelOf = (opts: { value: string; label: string }[], v: string) =>
  opts.find((o) => o.value === v)?.label ?? v;

type Phase = "intro" | "steps" | "submitting" | "done";

/** Reads the link's details on its own, so the rest of the form can be in the page's HTML. */
function LinkDetails({ onRead }: { onRead: (email: string, service: string) => void }) {
  const params = useSearchParams();
  const email = params.get("email") ?? "";
  const service = params.get("service") ?? "";
  useEffect(() => onRead(email, service), [email, service]);
  return null;
}

export default function StrategySession() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("intro");
  const [stepIndex, setStepIndex] = useState(0);
  const [values, setValues] = useState<Values>(initialValues);
  const [phoneError, setPhoneError] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  // A retry after a failed send is still the same completion
  const completed = useRef(false);

  const questions = followUps.filter((f) => values.services.includes(f.service));
  const steps = STEP_IDS.filter((id) => id !== "details" || questions.length > 0);
  const stepId: StepId = steps[stepIndex];

  // Read out each new question. Steps with a text box focus that instead.
  const promptRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (phase === "steps" && !["name", "email", "website", "obstacle"].includes(stepId)) promptRef.current?.focus();
  }, [phase, stepId]);
  const firstName = values.name.trim().split(/\s+/)[0] || "";

  const canAdvance = useMemo(() => {
    switch (stepId) {
      case "name":
        return values.name.trim().length > 0;
      case "email":
        return emailRe.test(values.email.trim()) && phoneOk(values.phone);
      case "website":
        return values.website.trim().length > 0;
      case "services":
        return values.services.length > 0;
      case "details":
        return values.services.every((s) => s === NOT_SURE || values.details[s]);
      case "budget":
        return values.budget.length > 0;
      case "current_revenue":
        return values.current_revenue.length > 0;
      case "target_revenue":
        return values.target_revenue.length > 0;
      case "obstacle":
        return values.obstacle.trim().length > 0;
      case "timeline":
        return values.timeline.length > 0;
      default:
        return false;
    }
  }, [stepId, values]);

  function toggleService(service: string) {
    setValues((v) => {
      const picked = v.services.includes(service)
        ? v.services.filter((s) => s !== service)
        : service === NOT_SURE
          ? [NOT_SURE]
          : [...v.services.filter((s) => s !== NOT_SURE), service];
      const details = Object.fromEntries(Object.entries(v.details).filter(([s]) => picked.includes(s)));
      return { ...v, services: picked, details };
    });
  }

  // Never overwrites anything the visitor has already filled in
  function prefill(email: string, service: string) {
    const known = serviceOptions.some((o) => o.value === service);
    setValues((v) => ({
      ...v,
      email: v.email || email,
      services: v.services.length || !known ? v.services : [service],
    }));
  }

  function start() {
    track("strategy_session_start");
    setPhase("steps");
    setStepIndex(0);
  }

  function back() {
    setError(null);
    if (stepIndex === 0) {
      setPhase("intro");
    } else {
      setStepIndex((i) => i - 1);
    }
  }

  async function next() {
    setError(null);
    if (!canAdvance) {
      if (stepId === "email") setError("Enter a valid email address.");
      return;
    }
    if (stepIndex < steps.length - 1) {
      setStepIndex((i) => i + 1);
      return;
    }
    await submit();
  }

  async function submit() {
    setPhase("submitting");
    setServerError(null);
    if (!completed.current) {
      completed.current = true;
      track("strategy_session_complete");
    }

    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          source: "strategy-session",
          name: values.name,
          email: values.email,
          phone: values.phone.trim() || undefined,
          website: values.website,
          payload: {
            services: serviceOptions.filter((o) => values.services.includes(o.value)).map((o) => o.label),
            ...Object.fromEntries(questions.map((q) => [q.field, values.details[q.service]])),
            budget: labelOf(budgetOptions, values.budget),
            currentRevenue: labelOf(revenueOptions, values.current_revenue),
            targetRevenue: labelOf(revenueOptions, values.target_revenue),
            obstacle: values.obstacle,
            timeline: values.timeline,
          },
          _hp: values._hp,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        track("lead_error", { source: "strategy-session", error: json.error ?? String(res.status) });
        setServerError(
          res.status === 429
            ? "A few too many tries, give it a minute and try again."
            : `Something went wrong on our end. Try again, or email ${contactEmail()}.`,
        );
        setStepIndex(steps.length - 1);
        setPhase("steps");
        return;
      }
      track("lead_success", { source: "strategy-session" });
      router.push("/thank-you");
    } catch {
      track("lead_error", { source: "strategy-session", error: "network" });
      setServerError("Couldn't reach the server. Check your connection and try again.");
      setStepIndex(steps.length - 1);
      setPhase("steps");
    }
  }

  return (
    <div className="quiz strategy-quiz">
      <Suspense fallback={null}>
        <LinkDetails onRead={prefill} />
      </Suspense>
      {phase === "intro" && (
        <div className="quiz-card strategy-intro">
          <h1 className="strategy-headline">Free 30-minute strategy session</h1>
          <p className="strategy-sub">
            Find out where your marketing is costing you money, and what to do first. No obligation, 100% free.
          </p>
          <button className="bm-btn" onClick={start}>
            Get started
          </button>
        </div>
      )}

      {phase !== "intro" && (
        <>
          <div className="strategy-dots" aria-hidden="true">
            {steps.map((id, i) => (
              <span className="strategy-dot-wrap" key={id}>
                <span className={`strategy-dot ${i <= stepIndex ? "active" : ""}`} />
                {i < steps.length - 1 && (
                  <span className={`strategy-dot-line ${i < stepIndex ? "active" : ""}`} />
                )}
              </span>
            ))}
          </div>

          <div className="quiz-card strategy-card">
            {stepId === "name" && (
              <>
                <h2 className="strategy-prompt" id="ss-prompt" ref={promptRef} tabIndex={-1}>What&apos;s your name?</h2>
                <input
                  aria-labelledby="ss-prompt"
                  className="strategy-input"
                  type="text"
                  placeholder="Enter your first name"
                  autoFocus
                  value={values.name}
                  onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
                />
              </>
            )}

            {stepId === "email" && (
              <>
                <h2 className="strategy-prompt" id="ss-prompt" ref={promptRef} tabIndex={-1}>Awesome! What&apos;s your email{firstName ? `, ${firstName}` : ""}?</h2>
                <input
                  aria-labelledby="ss-prompt"
                  className={`strategy-input ${error ? "invalid" : ""}`}
                  type="email"
                  placeholder="you@company.com"
                  autoFocus
                  value={values.email}
                  onChange={(e) => {
                    setValues((v) => ({ ...v, email: e.target.value }));
                    if (error) setError(null);
                  }}
                />
                {error && <span className="err">{error}</span>}
                <div className={`field strategy-phone ${phoneError ? "invalid" : ""}`}>
                  <label htmlFor="ss-phone">Phone (optional)</label>
                  <input
                    id="ss-phone"
                    type="tel"
                    autoComplete="tel"
                    maxLength={30}
                    aria-invalid={phoneError}
                    aria-describedby={phoneError ? "ss-phone-err" : undefined}
                    value={values.phone}
                    onBlur={() => setPhoneError(!phoneOk(values.phone))}
                    onChange={(e) => {
                      const phone = e.target.value;
                      setValues((v) => ({ ...v, phone }));
                      if (phoneOk(phone)) setPhoneError(false);
                    }}
                  />
                  <span className="err" id="ss-phone-err" role="alert">
                    {phoneError && "Check the number, or leave it blank."}
                  </span>
                </div>
              </>
            )}

            {stepId === "website" && (
              <>
                <h2 className="strategy-prompt" id="ss-prompt" ref={promptRef} tabIndex={-1}>{firstName ? `${firstName}, what's` : "What's"} your website URL?</h2>
                <p className="strategy-help">If you don&apos;t have one, type &quot;don&apos;t have one&quot;</p>
                <input
                  aria-labelledby="ss-prompt"
                  className="strategy-input"
                  type="text"
                  placeholder="yourbusiness.com"
                  autoFocus
                  value={values.website}
                  onChange={(e) => setValues((v) => ({ ...v, website: e.target.value }))}
                />
              </>
            )}

            {stepId === "services" && (
              <>
                <h2 className="strategy-prompt" id="ss-prompt" ref={promptRef} tabIndex={-1}>What would you like help with?</h2>
                <p className="strategy-help">Pick as many as you like.</p>
                <div className="strategy-pill-grid multi" role="group" aria-labelledby="ss-prompt">
                  {serviceOptions.map((o) => (
                    <button
                      type="button"
                      key={o.value}
                      className={`strategy-pill ${values.services.includes(o.value) ? "selected" : ""}`}
                      aria-pressed={values.services.includes(o.value)}
                      onClick={() => toggleService(o.value)}
                    >
                      <span className="strategy-pill-dot" />
                      {o.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            {stepId === "details" && (
              <>
                <h2 className="strategy-prompt" id="ss-prompt" ref={promptRef} tabIndex={-1}>Where are you at now?</h2>
                <div className="quiz-form strategy-details">
                  {questions.map((q) => (
                    <div className="field" key={q.service}>
                      <label htmlFor={`ss-${q.service}`}>{q.question}</label>
                      <select
                        id={`ss-${q.service}`}
                        className="quiz-select"
                        value={values.details[q.service] ?? ""}
                        onChange={(e) => {
                          const answer = e.target.value;
                          setValues((v) => ({ ...v, details: { ...v.details, [q.service]: answer } }));
                        }}
                      >
                        <option value="" disabled>Choose one</option>
                        {q.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    </div>
                  ))}
                </div>
              </>
            )}

            {stepId === "budget" && (
              <>
                <h2 className="strategy-prompt" id="ss-prompt" ref={promptRef} tabIndex={-1}>What&apos;s your monthly marketing budget?</h2>
                <p className="strategy-help">
                  We ask so we can figure out if we&apos;re a good fit, and what strategies make sense within your budget.
                </p>
                <div className="strategy-pill-grid" role="group" aria-labelledby="ss-prompt">
                  {budgetOptions.map((o) => (
                    <button
                      type="button"
                      key={o.value}
                      className={`strategy-pill ${values.budget === o.value ? "selected" : ""}`}
                      aria-pressed={values.budget === o.value}
                      onClick={() => setValues((v) => ({ ...v, budget: o.value }))}
                    >
                      <span className="strategy-pill-dot" />
                      {o.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            {(stepId === "current_revenue" || stepId === "target_revenue") && (
              <>
                <h2 className="strategy-prompt" id="ss-prompt" ref={promptRef} tabIndex={-1}>
                  What&apos;s your {stepId === "current_revenue" ? "current" : "TARGET"} monthly revenue?
                </h2>
                <p className="strategy-help">
                  {stepId === "current_revenue"
                    ? "We're asking so we only recommend strategies that'll actually move the needle for you."
                    : "We're asking so we can build you a growth plan to help you get there."}
                </p>
                <div className="strategy-pill-grid" role="group" aria-labelledby="ss-prompt">
                  {revenueOptions.map((o) => (
                    <button
                      type="button"
                      key={o.value}
                      className={`strategy-pill ${values[stepId] === o.value ? "selected" : ""}`}
                      aria-pressed={values[stepId] === o.value}
                      onClick={() => setValues((v) => ({ ...v, [stepId]: o.value }))}
                    >
                      <span className="strategy-pill-dot" />
                      {o.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            {stepId === "obstacle" && (
              <>
                <h2 className="strategy-prompt" id="ss-prompt" ref={promptRef} tabIndex={-1}>
                  {firstName ? `${firstName}, be` : "Be"} honest… what&apos;s the #1 thing holding your business back?
                </h2>
                <p className="strategy-help">
                  Don&apos;t skip the hairy details, the more you tell us, the more useful the call will be.
                </p>
                <textarea
                  aria-labelledby="ss-prompt"
                  className="strategy-textarea"
                  autoFocus
                  value={values.obstacle}
                  onChange={(e) => setValues((v) => ({ ...v, obstacle: e.target.value }))}
                />
              </>
            )}

            {stepId === "timeline" && (
              <>
                <h2 className="strategy-prompt" id="ss-prompt" ref={promptRef} tabIndex={-1}>When are you looking to get started?</h2>
                <div className="strategy-pill-grid" role="group" aria-labelledby="ss-prompt">
                  {timelineOptions.map((o) => (
                    <button
                      type="button"
                      key={o.value}
                      className={`strategy-pill ${o.full ? "full" : ""} ${values.timeline === o.value ? "selected" : ""}`}
                      aria-pressed={values.timeline === o.value}
                      onClick={() => setValues((v) => ({ ...v, timeline: o.value }))}
                    >
                      <span className="strategy-pill-dot" />
                      {o.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
              <label htmlFor="ss-hp">Leave blank</label>
              <input
                id="ss-hp"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={values._hp}
                onChange={(e) => setValues((v) => ({ ...v, _hp: e.target.value }))}
              />
            </div>

            {serverError && <p className="form-error" role="alert">{serverError}</p>}

            <div className="quiz-actions">
              <button className="bm-back" onClick={back} disabled={phase === "submitting"}>
                ← Back
              </button>
              <button
                className="bm-btn"
                onClick={next}
                disabled={!canAdvance || phase === "submitting"}
              >
                {phase === "submitting"
                  ? "Sending…"
                  : stepIndex === steps.length - 1
                    ? "Book my session →"
                    : "Continue →"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
