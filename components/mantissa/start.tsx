"use client";

import { useState } from "react";
import { PROJECT_TYPES, STUDIO_INFO } from "@/lib/studio-data";
import { label, nn, tile, pearlTile, grid, h1, btnPearl, btnLine, textLink } from "./ui";

/**
 * /start: the brief as a bento. Same delivery as before: POST /api/brief,
 * and if email isn't set up there, a ready brief to send from your own email.
 */
const TIMELINES = ["As soon as possible", "In 1 to 2 months", "In 3 months or more", "Just exploring"];
const BUDGETS = ["Under $2k", "$2k to $5k", "$5k to $10k", "$10k and up", "Not sure yet"];
const NEXT = [
  { title: "I read your brief", body: "Everything you send comes to me, not to a sales team." },
  { title: "We talk it through", body: "A short call or a few emails to understand the problem and who it is for." },
  { title: "A fixed price", body: "A written brief and a fixed price, agreed before any work begins." },
];

type TypeId = (typeof PROJECT_TYPES)[number]["id"];

const field =
  "h-12 w-full rounded-[12px] border border-mn-ash/30 bg-mn-obsidian px-4 text-[15px] text-mn-pearl placeholder:text-mn-ash/70 focus:border-mn-pearl focus:outline-none";

function Chips({ legend, options, value, onChange }: { legend: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <fieldset className="grid gap-3">
      <legend className={`${label} mb-3`}>{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = o === value;
          return (
            <label
              key={o}
              className={`inline-flex h-10 cursor-pointer items-center rounded-full px-4 text-[14px] transition-colors duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-mn-pearl ${
                on ? "bg-mn-pearl text-mn-obsidian" : "border border-mn-ash/40 text-mn-pearl hover:border-mn-pearl"
              }`}
            >
              <input type="radio" name={legend} value={o} checked={on} onChange={() => onChange(o)} className="sr-only" />
              {o}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function MantissaStart({ initialType }: { initialType?: string }) {
  const [selected, setSelected] = useState<TypeId>(
    PROJECT_TYPES.some((t) => t.id === initialType) ? (initialType as TypeId) : "unsure"
  );
  const [timeline, setTimeline] = useState(TIMELINES[1]);
  const [budget, setBudget] = useState(BUDGETS[4]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "mailto" | "error">("idle");

  const type = PROJECT_TYPES.find((t) => t.id === selected);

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
      if (res.status === 422) return setStatus("idle");
      if (res.status === 429) return setStatus("error");
    } catch {
      /* offline or blocked: fall through to sending it by email */
    }
    setStatus("mailto");
  };

  const done = status === "sent" || status === "mailto" || status === "error";

  return (
    <div className={grid}>
      <section aria-labelledby="start-h" className={`${tile} justify-between md:col-span-6 xl:col-span-8`}>
        <p className={label}>Start a project</p>
        <h1 id="start-h" className={`${h1} mn-rise max-w-[11em]`}>
          Tell me what has to be exact.
        </h1>
        <p className="max-w-[38em] text-[16px] leading-[26px] text-mn-pearl/85">
          A few questions, then it comes straight to me. Prefer email? Write to{" "}
          <a href={`mailto:${STUDIO_INFO.email}`} className={textLink}>
            {STUDIO_INFO.email}
          </a>
          .
        </p>
      </section>

      <section aria-labelledby="next-h" className={`${pearlTile} mn-paper md:col-span-6 xl:col-span-4`}>
        <p id="next-h" className={`${label} text-mn-obsidian/60`}>What happens next</p>
        <ol className="grid gap-4">
          {NEXT.map((n, i) => (
            <li key={n.title} className="grid grid-cols-[32px_1fr] gap-2">
              <span className="font-mono text-[11px] tracking-[0.12em] text-mn-obsidian/55">{nn(i)}</span>
              <span>
                <span className="block text-[15px] font-medium">{n.title}</span>
                <span className="block text-[14px] leading-[22px] text-mn-obsidian/70">{n.body}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {done ? (
        <section aria-live="polite" className={`${tile} md:col-span-6 xl:col-span-12`}>
          <p className={label}>{status === "sent" ? "Sent" : "One more step"}</p>
          <h2 className="font-display text-[clamp(32px,3.4vw,48px)] leading-[1.08]">
            {status === "sent"
              ? "Thanks. Your brief is with me."
              : status === "error"
                ? "That's a lot of briefs in a short time."
                : "Send it from your own email."}
          </h2>
          <p className="max-w-[40em] text-[16px] leading-[26px] text-mn-pearl/85">
            {status === "sent"
              ? "I read every brief myself and reply personally."
              : status === "error"
                ? "Please wait a few minutes, or send it from your own email instead."
                : "The form couldn't deliver it just now, so your brief is ready to send from your email app."}
          </p>
          <div className="flex flex-wrap gap-3">
            {status !== "sent" && (
              <a href={mailto} className={btnPearl}>
                Open it in my email
              </a>
            )}
            <button type="button" onClick={() => setStatus("idle")} className={btnLine}>
              {status === "sent" ? "Send another" : "Back to the brief"}
            </button>
          </div>
        </section>
      ) : (
        <form onSubmit={onSubmit} className="contents">
          <fieldset className={`${tile} md:col-span-6 xl:col-span-12`}>
            <legend className="sr-only">Project type</legend>
            <p className={label}>01 / What kind of project</p>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {PROJECT_TYPES.map((t) => {
                const on = t.id === selected;
                return (
                  <label
                    key={t.id}
                    className={`relative grid cursor-pointer gap-2 rounded-[16px] p-5 transition-colors duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-mn-pearl ${
                      on ? "bg-mn-pearl text-mn-obsidian" : "border border-mn-ash/25 bg-mn-obsidian/40 hover:border-mn-ash/60"
                    }`}
                  >
                    <input type="radio" name="type" value={t.id} checked={on} onChange={() => setSelected(t.id)} className="sr-only" />
                    <span className="text-[17px] font-medium">{t.title}</span>
                    <span className={`text-[14px] leading-[22px] ${on ? "text-mn-obsidian/75" : "text-mn-pearl/70"}`}>{t.line}</span>
                    <span className={`font-mono text-[10px] uppercase tracking-[0.1em] ${on ? "text-mn-obsidian/60" : "text-mn-ash"}`}>{t.includes.join(" · ")}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className={`${tile} md:col-span-6 xl:col-span-5`}>
            <p className={label}>02 / Timing and budget</p>
            <Chips legend="When do you want to start?" options={TIMELINES} value={timeline} onChange={setTimeline} />
            <Chips legend="Rough budget" options={BUDGETS} value={budget} onChange={setBudget} />
          </div>

          <div className={`${tile} md:col-span-6 xl:col-span-7`}>
            <p className={label}>03 / About you and the work</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-[14px]">Your name</span>
                <input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={field} maxLength={120} />
              </label>
              <label className="grid gap-2">
                <span className="text-[14px]">Email</span>
                <input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} maxLength={200} />
              </label>
              <label className="grid gap-2 sm:col-span-2">
                <span className="text-[14px]">
                  Company or team <span className="text-mn-ash">(optional)</span>
                </span>
                <input autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} className={field} maxLength={160} />
              </label>
              <label className="grid gap-2 sm:col-span-2">
                <span className="text-[14px]">What do you need?</span>
                <textarea
                  rows={5}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={5000}
                  placeholder="The problem, who it's for, and anything that has to be exact."
                  className={`${field} h-auto py-3 leading-[24px]`}
                />
              </label>
              <label aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                Website
                <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
              </label>
            </div>
            <button type="submit" disabled={status === "sending"} aria-busy={status === "sending"} className={`${btnPearl} disabled:opacity-60`}>
              {status === "sending" ? "Sending" : "Send the brief"}
            </button>
          </div>
        </form>
      )}

    </div>
  );
}
