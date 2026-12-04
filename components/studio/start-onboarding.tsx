"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, X } from "@phosphor-icons/react";
import { PROJECT_TYPES, STUDIO_INFO } from "@/lib/studio-data";
import { gsap, Flip, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

type TypeId = (typeof PROJECT_TYPES)[number]["id"];

const TIMELINES = ["As soon as possible", "In 1 to 2 months", "In 3 months or more", "Just exploring"];
const BUDGETS = ["Under $2k", "$2k to $5k", "$5k to $10k", "$10k and up", "Not sure yet"];
const pad = (n: number) => String(n).padStart(2, "0");

/** Each project type in its own colour, like the work cards. */
const TONES: Record<string, { bg: string; ink: string }> = {
  brand: { bg: "var(--rc-almond)", ink: "var(--rc-night)" },
  product: { bg: "var(--rc-blue)", ink: "var(--rc-night)" },
  website: { bg: "var(--rc-case-portfolio)", ink: "var(--rc-paper)" },
  system: { bg: "var(--rc-night)", ink: "var(--rc-paper)" },
  data: { bg: "var(--rc-case-ri360)", ink: "var(--rc-paper)" },
  unsure: { bg: "var(--rc-card)", ink: "var(--rc-night)" },
};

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
 * /start — choose a project type; the chosen card expands (GSAP Flip) into
 * the brief. Briefs post to /api/brief (Resend); if that isn't configured
 * or fails, the visitor's email app opens with the brief drafted instead.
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
  /** idle: form. sending: posting. sent: delivered. mailto: handed to the email app. error: neither worked. */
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

  const mailto = `mailto:${STUDIO_INFO.email}?subject=${encodeURIComponent(
    `Project brief: ${type?.title ?? "New project"}${company ? `, ${company}` : ""}`
  )}&body=${encodeURIComponent(brief())}`;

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
      /* offline or blocked: fall through to the email app */
    }
    window.location.assign(mailto);
    setStatus("mailto");
  };

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(brief());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the mailto link still works */
    }
  };

  return (
    <div ref={root} className="mx-auto max-w-6xl px-4 pb-28 pt-32 sm:px-6 sm:pt-40 lg:px-8">
      <header className="max-w-3xl">
        <h1 className="font-heading text-[clamp(3rem,8vw,7rem)] font-semibold leading-[0.92] tracking-[-0.06em] text-rc-night">
          Start a project<span className="text-rc-blue">.</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-rc-deep">
          Pick a project type, answer four questions, and it reaches me.
        </p>
        <ol className="mt-8 flex flex-wrap items-center gap-2 text-sm" aria-label="How it works">
          {["Pick a type", "Four questions", "Straight to my inbox"].map((s, i) => (
            <li key={s} className="flex items-center gap-2">
              <span className="rounded-full bg-rc-almond/70 px-3 py-1 text-rc-night">
                <span className="tabular-nums opacity-60">{i + 1}</span> {s}
              </span>
              {i < 2 && <span aria-hidden="true" className="h-px w-4 bg-rc-night/25" />}
            </li>
          ))}
        </ol>
      </header>

      <div className={cn("so-stage relative mt-14 scroll-mt-28", selected && "min-h-[52rem] sm:min-h-[44rem]")}>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROJECT_TYPES.map((t, i) => {
            const expanded = selected === t.id;
            const dimmed = selected !== null && !expanded;
            return (
              <li key={t.id} className="relative min-h-[15rem]">
                {expanded ? (
                  <div aria-hidden="true" className="absolute inset-0" />
                ) : (
                  <div
                    data-flip-id={t.id}
                    className={cn(
                      "so-card absolute inset-0 overflow-clip rounded-[1.5rem] shadow-[0_24px_50px_-28px_rgba(31,42,54,0.55)] ring-1 ring-rc-night/5 transition-[opacity,rotate,translate] duration-300 hover:-translate-y-1 hover:rotate-0",
                      i % 2 ? "rotate-[1.2deg]" : "-rotate-[1.2deg]",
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
                        <span className="text-sm tabular-nums opacity-70">{pad(i + 1)}</span>
                        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-current/25 transition-transform duration-300 group-hover:rotate-45">
                          <ArrowUpRight className="h-4 w-4" weight="bold" />
                        </span>
                      </div>
                      <div>
                        <span className="block font-heading text-[1.75rem] font-semibold leading-none tracking-[-0.04em]">{t.title}</span>
                        <span className="mt-3 block text-base leading-relaxed opacity-85">{t.line}</span>
                        <span className="mt-4 block text-sm opacity-65">{t.includes.join(", ")}</span>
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
            aria-labelledby="so-title"
            className="so-card absolute inset-0 z-20 overflow-y-auto rounded-[1.75rem] bg-rc-night text-rc-paper shadow-[0_40px_80px_-35px_rgba(31,42,54,0.65)]"
          >
            <div className="grid grid-cols-1 gap-10 p-6 sm:p-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-sm text-rc-foil">Your project</p>
                  <button
                    type="button"
                    onClick={() => toggle(null)}
                    aria-label="Choose a different project type"
                    className="rc-pressable flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-rc-almond/20 text-rc-almond hover:bg-rc-almond/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue"
                  >
                    <X className="h-4 w-4" weight="bold" />
                  </button>
                </div>
                <h2 id="so-title" className="mt-4 font-heading text-4xl font-semibold tracking-[-0.04em] text-rc-paper">
                  {type.title}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-rc-blue-300">{type.line}</p>
                <ul className="mt-6 space-y-2">
                  {type.includes.map((inc) => (
                    <li key={inc} className="flex items-center gap-2.5 text-sm text-rc-almond">
                      <Check className="h-3.5 w-3.5 text-rc-foil" weight="bold" />
                      {inc}
                    </li>
                  ))}
                </ul>
                <p className="mt-8 text-sm leading-relaxed text-rc-blue-300/80">
                  Press Escape to pick another type.
                </p>
              </div>

              {sent ? (
                <div className="so-form flex flex-col justify-center lg:col-span-8">
                  <h3 role="status" className="font-heading text-3xl font-semibold tracking-[-0.03em] text-rc-paper">
                    {status === "sent"
                      ? `Thanks, ${name.split(" ")[0] || "got it"}. Your brief is in.`
                      : status === "error"
                        ? "That didn't go through."
                        : "Your email app should be open."}
                  </h3>
                  <p className="mt-3 max-w-lg text-base leading-relaxed text-rc-blue-300">
                    {status === "sent" ? (
                      <>I read every brief myself and will reply to {email} soon. Copy the brief below if you want a record of it.</>
                    ) : (
                      <>
                        {status === "error" ? "Too many tries in a short time. " : "Send the drafted email and it reaches me directly. If nothing opened, "}
                        copy the brief and email it to{" "}
                        <a href={`mailto:${STUDIO_INFO.email}`} className="text-rc-paper underline decoration-rc-blue/60 underline-offset-4">
                          {STUDIO_INFO.email}
                        </a>
                        .
                      </>
                    )}
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={onCopy}
                      className="rc-pressable inline-flex cursor-pointer items-center gap-2 rounded-full bg-rc-almond px-5 py-2.5 text-sm font-medium text-rc-night hover:bg-rc-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue"
                    >
                      {copied ? <Check className="h-4 w-4" weight="bold" /> : <Copy className="h-4 w-4" weight="bold" />}
                      {copied ? "Copied" : "Copy the brief"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus("idle")}
                      className="rc-pressable cursor-pointer rounded-full border border-rc-almond/25 px-5 py-2.5 text-sm text-rc-almond hover:border-rc-almond/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue"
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
                      className="group rc-pressable inline-flex cursor-pointer items-center disabled:cursor-wait disabled:opacity-60 gap-2 rounded-full bg-rc-almond py-1.5 pl-5 pr-1.5 text-sm font-medium text-rc-night hover:bg-rc-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue"
                    >
                      {status === "sending" ? "Sending" : "Send the brief"}
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rc-night/10 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                        <ArrowUpRight className="h-4 w-4" weight="bold" />
                      </span>
                    </button>
                    <p className="text-sm text-rc-blue-300/80">Goes straight to my inbox. I reply personally.</p>
                  </div>
                </form>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
