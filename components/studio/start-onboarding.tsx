"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, Check, Copy, EnvelopeSimple } from "@phosphor-icons/react";
import { PROJECT_TYPES, STUDIO_INFO } from "@/lib/studio-data";
import { gsap, Flip, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { CloudField, type CloudSpot } from "@/components/studio/cloud-field";
import { PRICE } from "@/components/studio/services-editorial";
import { cn } from "@/lib/utils";

type TypeId = (typeof PROJECT_TYPES)[number]["id"];

const TIMELINES = ["As soon as possible", "In 1 to 2 months", "In 3 months or more", "Just exploring"];
const BUDGETS = ["Under $2k", "$2k to $5k", "$5k to $10k", "$10k and up", "Not sure yet"];
const pad = (n: number) => String(n).padStart(2, "0");
const KICKER = "font-mono text-xs uppercase tracking-[0.18em]";

/** Each project type in the same colour as its band on the Services page. */
const TONES: Record<string, { bg: string; ink: string }> = {
  brand: { bg: "var(--rc-case-brand)", ink: "var(--rc-night)" },
  product: { bg: "var(--rc-case-tessra)", ink: "var(--rc-paper)" },
  website: { bg: "var(--rc-case-portfolio)", ink: "var(--rc-paper)" },
  system: { bg: "var(--rc-blue)", ink: "var(--rc-night)" },
  data: { bg: "var(--rc-case-ri360)", ink: "var(--rc-paper)" },
  unsure: { bg: "var(--rc-ink)", ink: "var(--rc-paper)" },
};

/** Project type id to its Services price. */
const PRICE_OF: Record<string, string | undefined> = {
  brand: PRICE.brand.from,
  product: PRICE.product.from,
  website: PRICE.web.from,
  system: PRICE.systems.from,
  data: PRICE.data.from,
};

const STEPS = [
  { title: "Pick a type", body: "Choose the kind of project, or Not sure yet." },
  { title: "Four questions", body: "Timing, budget, who you are and what you need." },
  { title: "Straight to me", body: "I read every brief myself and reply personally." },
];

const NEXT = [
  { title: "I read your brief", body: "Everything you send comes to me, not to a sales team." },
  { title: "We talk it through", body: "A short call or a few emails to understand the problem and who it is for." },
  { title: "A fixed price", body: "A written brief and a fixed price, agreed before any work begins." },
];

/** Clouds in the hero's open space. */
const HERO_SPOTS: CloudSpot[] = [
  { variant: 2, className: "right-[-10%] top-[10%] w-[36vw] md:right-[3%] md:top-[12%] md:w-[21vw]", delay: -0.6, depth: 0.7 },
  { variant: 1, className: "hidden md:block right-[27%] top-[36%] w-[9vw]", delay: -2.9, depth: 0.4 },
];

function ChipGroup({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm text-rc-blue-300">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((opt) => {
          const on = value === opt;
          return (
            <label
              key={opt}
              className={cn(
                "rc-pressable cursor-pointer rounded-full border px-3.5 py-2 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-rc-blue",
                on
                  ? "border-rc-almond bg-rc-almond text-rc-night"
                  : "border-rc-almond/20 text-rc-almond hover:border-rc-almond/50"
              )}
            >
              <input
                type="radio"
                name={legend}
                value={opt}
                checked={on}
                onChange={() => onChange(opt)}
                className="sr-only"
              />
              {opt}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

const fieldClass =
  "mt-2 w-full rounded-xl border border-rc-almond/16 bg-rc-night/70 px-4 py-3 text-base text-rc-paper placeholder:text-rc-blue-300/50 transition-[border-color] duration-200 hover:border-rc-almond/30 focus-visible:border-rc-blue focus-visible:outline-none";

/**
 * /start, in the same poster style as Case studies, Media and Services.
 *  1. Dark hero: START A PROJECT set huge, with the three steps.
 *  2. Pick a type: one card per project type in its Services colour, with
 *     the starting price. The chosen card expands (GSAP Flip) into the brief.
 *  3. What happens after you send it.
 * Briefs post to /api/brief (Resend). If that isn't set up or fails, the
 * visitor gets the brief ready to send from their own email instead.
 */
export function StartOnboarding({ initialType }: { initialType?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const [selected, setSelected] = useState<TypeId | null>(
    PROJECT_TYPES.some((t) => t.id === initialType) ? (initialType as TypeId) : null
  );
  const [timeline, setTimeline] = useState(TIMELINES[1]);
  const [budget, setBudget] = useState(BUDGETS[4]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [notes, setNotes] = useState("");
  /** idle: form. sending: posting. sent: delivered. mailto: send it from your own email. error: too many tries. */
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "mailto" | "error">("idle");
  const sent = status === "sent" || status === "mailto" || status === "error";
  const [website, setWebsite] = useState(""); // honeypot
  const [copied, setCopied] = useState(false);

  const type = PROJECT_TYPES.find((t) => t.id === selected);

  const toggle = (id: TypeId | null) => {
    flipState.current = Flip.getState(".so-card", { props: "borderRadius,backgroundColor,color" });
    setSelected(id);
    setStatus("idle");
  };

  // Hero and section entrances, once.
  useGSAP(
    () => {
      const scope = root.current!;
      const mm = gsap.matchMedia(scope);
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const title = SplitText.create(scope.querySelectorAll(".so-title"), { type: "lines,chars", mask: "lines" });
        gsap.from(title.chars, { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.025, delay: 0.3 });
        gsap.from(scope.querySelectorAll(".so-kick > *, .so-lede"), { opacity: 0, y: 12, duration: 0.8, stagger: 0.06, delay: 0.6 });
        gsap.from(scope.querySelectorAll(".so-step"), { opacity: 0, y: 18, duration: 0.8, ease: "power3.out", stagger: 0.06, delay: 0.8 });
        gsap.from(scope.querySelectorAll(".so-hero-cloud"), { opacity: 0, scale: 0.6, duration: 1.4, ease: "expo.out", stagger: 0.12, delay: 0.7 });
        gsap.from(scope.querySelectorAll(".so-pick > *"), { opacity: 0, y: 24, duration: 0.9, ease: "power3.out", stagger: 0.06, delay: 1, clearProps: "opacity,transform" });
        gsap.from(scope.querySelectorAll(".so-next"), { opacity: 0, y: 24, duration: 0.9, ease: "power3.out", stagger: 0.08, scrollTrigger: { trigger: scope.querySelector(".so-after"), start: "top 80%" } });
        return () => title.revert();
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  // Play the FLIP after React commits the new layout.
  useGSAP(
    () => {
      const state = flipState.current;
      if (!state) return;
      flipState.current = null;
      const reduce = prefersReducedMotion();
      Flip.from(state, {
        duration: reduce ? 0 : 0.8,
        ease: "power4.inOut",
        targets: ".so-card",
        absolute: true,
        nested: true,
        zIndex: 20,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: 0.3 }),
      });
      if (selected && !reduce) {
        gsap.fromTo(
          ".so-form > *",
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.05, delay: 0.45, ease: "expo.out" }
        );
      }
      if (selected) {
        root.current?.querySelector<HTMLElement>(".so-stage")?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
        window.setTimeout(() => root.current?.querySelector<HTMLInputElement>("#so-name")?.focus({ preventScroll: true }), reduce ? 0 : 850);
      }
    },
    { scope: root, dependencies: [selected] }
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selected) toggle(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const brief = () =>
    [
      `Project type: ${type?.title ?? "Not chosen"}`,
      `Timeline: ${timeline}`,
      `Budget: ${budget}`,
      "",
      `Name: ${name || "Not given"}`,
      `Email: ${email || "Not given"}`,
      `Company or team: ${company || "Not given"}`,
      "",
      "What I need:",
      notes || "Let's talk.",
    ].join("\n");

  const subject = `Project brief: ${type?.title ?? "New project"}${company ? `, ${company}` : ""}`;
  const mailto = `mailto:${STUDIO_INFO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(brief())}`;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(STUDIO_INFO.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(brief())}`;

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending" || !e.currentTarget.reportValidity()) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: type?.title, timeline, budget, name, email, company, notes, website }),
      });
      if (res.ok) return setStatus("sent");
      if (res.status === 422) return setStatus("idle"); // browser validation should catch this first
      if (res.status === 429) return setStatus("error");
    } catch {
      /* offline or blocked: fall through to sending it by email */
    }
    // Not set up, or the send failed: hand the visitor a ready brief to send themselves.
    setStatus("mailto");
  };

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(brief());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the email links still work */
    }
  };

  const pill =
    "rc-pressable inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue";

  return (
    <div ref={root} className="bg-rc-paper text-rc-night">
      {/* 1. Dark hero */}
      <header className="relative overflow-clip bg-rc-ink px-5 pb-16 pt-32 text-rc-paper sm:px-6 sm:pt-40">
        <CloudField className="so-hero-cloud" spots={HERO_SPOTS} />
        <div className="relative">
          <p className={`so-kick ${KICKER} flex flex-wrap gap-x-6 gap-y-1 text-rc-blue-300`}>
            <span>Work with me</span>
            <span className="tabular-nums">{pad(STEPS.length)} steps</span>
          </p>
          <h1 className="so-title mt-5 max-w-[10ch] font-poster text-[clamp(4.25rem,13vw,15rem)] uppercase leading-[0.84] tracking-[-0.01em]">
            Start a project
          </h1>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-8 md:items-end">
            <p className="so-lede max-w-[44ch] text-[1.0625rem] leading-[1.6] text-rc-paper/75 md:col-span-5">
              Pick what you need, answer four short questions, and your brief reaches me directly.
            </p>
            <p className="so-lede text-sm text-rc-blue-300 md:col-span-3 md:justify-self-end md:text-right">
              Prefer email?{" "}
              <a href={`mailto:${STUDIO_INFO.email}`} className="text-rc-paper underline decoration-rc-paper/30 underline-offset-4 hover:decoration-rc-paper">
                {STUDIO_INFO.email}
              </a>
            </p>
          </div>

          <ol className="mt-16 border-t border-rc-paper/15 md:mt-24" aria-label="How it works">
            {STEPS.map((s, i) => (
              <li key={s.title} className="so-step grid grid-cols-[auto_1fr] items-baseline gap-x-4 border-b border-rc-paper/15 py-4 md:grid-cols-8 md:gap-x-6">
                <span className={`${KICKER} tabular-nums text-rc-blue-300 md:col-span-1`}>{pad(i + 1)}</span>
                <span className="font-poster text-[clamp(1.6rem,2.6vw,3rem)] uppercase leading-none md:col-span-3">{s.title}</span>
                <span className="col-start-2 mt-1 text-sm text-rc-blue-300 md:col-span-4 md:col-start-auto md:mt-0">{s.body}</span>
              </li>
            ))}
          </ol>
        </div>
      </header>

      {/* 2. Pick a type, then the brief */}
      <section aria-labelledby="so-pick-title" className="px-5 pb-24 pt-20 sm:px-6 sm:pt-28">
        <div className="so-pick">
          <p className={`${KICKER} text-rc-deep`}>Step 01</p>
          <div className="mt-4 flex items-end justify-between gap-6 pb-4">
            <h2 id="so-pick-title" className="font-poster text-[clamp(3rem,8vw,8.5rem)] uppercase leading-[0.84] tracking-[-0.01em]">
              What are you making?
            </h2>
          </div>
          <span aria-hidden="true" className="block h-px bg-current opacity-20" />
        </div>

        <div className={cn("so-stage relative mt-12 scroll-mt-28", selected && "min-h-[70rem] sm:min-h-[54rem]")}>
          <ul className="so-pick grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PROJECT_TYPES.map((t, i) => {
              const expanded = selected === t.id;
              const dimmed = selected !== null && !expanded;
              const price = PRICE_OF[t.id];
              return (
                <li key={t.id} className="relative min-h-[17rem]">
                  {expanded ? (
                    <div aria-hidden="true" className="absolute inset-0" />
                  ) : (
                    <div
                      data-flip-id={t.id}
                      className={cn(
                        "so-card absolute inset-0 overflow-clip rounded-[1.25rem] shadow-[0_30px_60px_-34px_rgb(26_36_47/0.55)] transition-[opacity,translate] duration-300 hover:-translate-y-1",
                        dimmed && "pointer-events-none opacity-20"
                      )}
                      style={{ backgroundColor: TONES[t.id].bg, color: TONES[t.id].ink }}
                    >
                      <button
                        type="button"
                        onClick={() => toggle(t.id)}
                        disabled={dimmed}
                        tabIndex={dimmed ? -1 : undefined}
                        className="group flex h-full w-full cursor-pointer flex-col justify-between p-6 text-left focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <span className={`${KICKER} tabular-nums opacity-70`}>{pad(i + 1)}</span>
                          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-current/25 transition-transform duration-300 group-hover:rotate-45">
                            <ArrowUpRight className="h-4 w-4" weight="bold" />
                          </span>
                        </div>
                        <div>
                          <span className="block font-poster text-[clamp(2.25rem,3.4vw,3.25rem)] uppercase leading-[0.9]">{t.title}</span>
                          <span className="mt-3 block text-[0.9375rem] leading-relaxed opacity-85">{t.line}</span>
                          <span className="mt-5 flex items-center justify-between gap-4 border-t border-current/20 pt-3 text-sm">
                            <span className="opacity-70">{t.includes.join(", ")}</span>
                            <span className="shrink-0 tabular-nums">{price ? `From ${price}` : "We shape it"}</span>
                          </span>
                        </div>
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          {/* The expanded card is re-parented over the whole stage */}
          {type && (
            <section
              data-flip-id={type.id}
              aria-labelledby="so-type-title"
              className="so-card absolute inset-0 z-20 overflow-y-auto rounded-[1.5rem] bg-rc-ink text-rc-paper shadow-[0_40px_80px_-35px_rgb(26_36_47/0.65)]"
            >
              {/* Way back to the choices, and a quick switch to any other type */}
              <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b border-rc-paper/10 bg-rc-ink/95 px-6 py-4 backdrop-blur sm:px-10">
                <button
                  type="button"
                  onClick={() => toggle(null)}
                  className="group rc-pressable mr-2 inline-flex cursor-pointer items-center gap-2 rounded-full bg-rc-almond py-1.5 pl-1.5 pr-4 text-sm font-medium text-rc-night hover:bg-rc-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-rc-night/10">
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5" weight="bold" />
                  </span>
                  All project types
                </button>
                <span className="sr-only">Or switch to:</span>
                {PROJECT_TYPES.map((t) => {
                  const on = t.id === type.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => !on && toggle(t.id)}
                      aria-current={on ? "true" : undefined}
                      className={cn(
                        "rc-pressable cursor-pointer rounded-full border px-3.5 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue",
                        on ? "cursor-default border-rc-paper/60 text-rc-paper" : "border-rc-almond/20 text-rc-blue-300 hover:border-rc-almond/50 hover:text-rc-almond"
                      )}
                    >
                      {t.title}
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-1 gap-10 p-6 sm:p-10 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <p className={`${KICKER} text-rc-blue-300`}>Step 02 · Your project</p>
                  <h2 id="so-type-title" className="mt-5 font-poster text-[clamp(3rem,5vw,4.75rem)] uppercase leading-[0.88]">
                    {type.title}
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-rc-blue-300">{type.line}</p>
                  <ul className="mt-6 space-y-2">
                    {type.includes.map((inc) => (
                      <li key={inc} className="flex items-center gap-2.5 text-sm text-rc-almond">
                        <Check className="h-3.5 w-3.5 text-rc-blue" weight="bold" />
                        {inc}
                      </li>
                    ))}
                  </ul>
                  {PRICE_OF[type.id] && (
                    <p className="mt-8 border-t border-rc-paper/15 pt-4">
                      <span className={`${KICKER} block text-rc-blue-300`}>Starts from</span>
                      <span className="mt-2 block font-poster text-[clamp(2.5rem,4vw,3.5rem)] leading-none tabular-nums">{PRICE_OF[type.id]}</span>
                    </p>
                  )}
                  <p className="mt-6 text-sm leading-relaxed text-rc-blue-300/80">Change your mind? Pick another type above, or press Escape.</p>
                </div>

                {sent ? (
                  <div className="so-form flex flex-col justify-center lg:col-span-8">
                    <p className={`${KICKER} text-rc-blue-300`}>{status === "sent" ? "Sent" : "One more step"}</p>
                    <h3 role="status" className="mt-4 font-poster text-[clamp(2.5rem,4.5vw,4.25rem)] uppercase leading-[0.9]">
                      {status === "sent"
                        ? `Thanks, ${name.split(" ")[0] || "got it"}. Your brief is in.`
                        : status === "error"
                          ? "That didn't go through."
                          : "Send it from your email"}
                    </h3>
                    <p className="mt-4 max-w-lg text-base leading-relaxed text-rc-blue-300">
                      {status === "sent" ? (
                        <>I read every brief myself and will reply to {email}. Copy the brief below if you want a record of it.</>
                      ) : status === "error" ? (
                        <>Too many tries in a short time. Your brief is ready below: send it from your email to {STUDIO_INFO.email} and it reaches me directly.</>
                      ) : (
                        <>Your brief is written and ready. Open it in your email or Gmail and press send, and it reaches me at {STUDIO_INFO.email}.</>
                      )}
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3">
                      {status !== "sent" && (
                        <>
                          <a href={mailto} className={cn(pill, "bg-rc-almond text-rc-night hover:bg-rc-paper")}>
                            <EnvelopeSimple className="h-4 w-4" weight="bold" />
                            Open in my email app
                          </a>
                          <a href={gmail} target="_blank" rel="noopener noreferrer" className={cn(pill, "border border-rc-almond/25 text-rc-almond hover:border-rc-almond/60")}>
                            Write it in Gmail
                            <ArrowUpRight className="h-4 w-4" weight="bold" />
                          </a>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={onCopy}
                        className={cn(pill, status === "sent" ? "bg-rc-almond text-rc-night hover:bg-rc-paper" : "border border-rc-almond/25 text-rc-almond hover:border-rc-almond/60")}
                      >
                        {copied ? <Check className="h-4 w-4" weight="bold" /> : <Copy className="h-4 w-4" weight="bold" />}
                        {copied ? "Copied" : "Copy the brief"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatus("idle")}
                        className={cn(pill, "font-normal text-rc-blue-300 underline decoration-rc-blue-300/40 underline-offset-4 hover:text-rc-paper")}
                      >
                        Edit the brief
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={onSubmit} className="so-form space-y-7 lg:col-span-8">
                    <ChipGroup legend="When do you want to start?" options={TIMELINES} value={timeline} onChange={setTimeline} />
                    <ChipGroup legend="Rough budget" options={BUDGETS} value={budget} onChange={setBudget} />
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <label className="block text-sm text-rc-blue-300">
                        Your name
                        <input id="so-name" required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={fieldClass} />
                      </label>
                      <label className="block text-sm text-rc-blue-300">
                        Email
                        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className={fieldClass} />
                      </label>
                    </div>
                    <label className="block text-sm text-rc-blue-300">
                      Company or team (optional)
                      <input value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" className={fieldClass} />
                    </label>
                    <label className="block text-sm text-rc-blue-300">
                      What should I know?
                      <textarea
                        rows={4}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="The problem, who it's for, links to anything that exists today."
                        className={cn(fieldClass, "resize-y")}
                      />
                    </label>
                    {/* Honeypot for bots: hidden from people and assistive tech */}
                    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                      <label>
                        Website
                        <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                      </label>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      <button
                        type="submit"
                        disabled={status === "sending"}
                        aria-busy={status === "sending"}
                        className="group rc-pressable inline-flex cursor-pointer items-center gap-2 rounded-full bg-rc-almond py-1.5 pl-5 pr-1.5 text-sm font-medium text-rc-night hover:bg-rc-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue disabled:cursor-wait disabled:opacity-60"
                      >
                        {status === "sending" ? "Sending" : "Send the brief"}
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rc-night/10 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                          <ArrowUpRight className="h-4 w-4" weight="bold" />
                        </span>
                      </button>
                      <p className="text-sm text-rc-blue-300/80">Goes straight to me. I reply personally.</p>
                    </div>
                  </form>
                )}
              </div>
            </section>
          )}
        </div>
      </section>

      {/* 3. What happens next */}
      <section aria-labelledby="so-next-title" className="so-after bg-rc-almond px-5 py-20 text-rc-night sm:px-6 sm:py-28">
        <p className={`${KICKER} text-rc-deep`}>After you send it</p>
        <h2 id="so-next-title" className="mt-4 font-poster text-[clamp(3rem,8vw,8.5rem)] uppercase leading-[0.84] tracking-[-0.01em]">
          What happens next
        </h2>
        <ol className="mt-12 grid grid-cols-1 gap-x-6 border-t border-rc-night/20 md:grid-cols-3">
          {NEXT.map((n, i) => (
            <li key={n.title} className="so-next border-b border-rc-night/20 py-6 md:border-b-0 md:pr-6">
              <span className={`${KICKER} tabular-nums opacity-60`}>{pad(i + 1)}</span>
              <h3 className="mt-4 font-poster text-[clamp(2rem,3vw,3rem)] uppercase leading-none">{n.title}</h3>
              <p className="mt-3 max-w-[34ch] text-[0.9375rem] leading-relaxed opacity-80">{n.body}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
