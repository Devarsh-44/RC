"use client";

import { useId, useState } from "react";
import Image from "next/image";
import type { CaseStudyLab } from "@/lib/studio-data";
import { cn } from "@/lib/utils";

/**
 * Hands-on pieces for case studies, each built only from numbers the project
 * itself publishes. Rendered by CaseStudyView when a study sets `lab`.
 */
export function CaseLab({ lab }: { lab: CaseStudyLab }) {
  if (lab === "tyre-wear") return <TyreWearLab />;
  if (lab === "mark-explorer") return <MarkExplorer />;
  return <TokenSwitch />;
}

function LabFrame({ kicker, title, intro, children }: { kicker: string; title: string; intro: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="mx-auto max-w-6xl px-4 pt-28 sm:px-6 lg:px-8">
      <p className="text-sm text-rc-foil">{kicker}</p>
      <h2 id={id} className="mt-2 font-heading text-3xl font-semibold tracking-[-0.03em] text-rc-paper sm:text-4xl">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-rc-blue-300">{intro}</p>
      <div className="mt-10">{children}</div>
    </section>
  );
}

function Segmented<T extends string>({ label, options, value, onChange, render }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void; render?: (v: T) => React.ReactNode }) {
  return (
    <fieldset>
      <legend className="text-sm text-rc-blue-300">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {options.map((o) => (
          <label
            key={o}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm transition-colors duration-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-rc-blue",
              o === value ? "border-rc-almond bg-rc-almond text-rc-night" : "border-rc-almond/20 text-rc-almond hover:border-rc-almond/50"
            )}
          >
            <input type="radio" name={label} value={o} checked={o === value} onChange={() => onChange(o)} className="sr-only" />
            {render ? render(o) : o}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/* ------------------------------------------------------------------ */
/* RI360: tyre wear and pit-stop cost                                   */
/* ------------------------------------------------------------------ */

// Medians published on ri360.vercel.app (30 Nov 2026 data build).
const COMPOUNDS = {
  Soft: { rate: 0.056, races: 71, color: "var(--rc-margin)" },
  Medium: { rate: 0.051, races: 115, color: "var(--rc-foil)" },
  Hard: { rate: 0.045, races: 105, color: "var(--rc-paper)" },
} as const;
type Compound = keyof typeof COMPOUNDS;
const PIT = { Imola: 28.9, Singapore: 28.5, "Portimão": 28.3, Lusail: 27.9, Miami: 20.8, "Montréal": 20.1, Spa: 19.2, Monaco: 19.0 } as const;
type Circuit = keyof typeof PIT;

/** Seconds lost to wear over a stint of n laps: rate × (1 + 2 + … + n). */
const wear = (rate: number, n: number) => (rate * n * (n + 1)) / 2;

function TyreWearLab() {
  const [compound, setCompound] = useState<Compound>("Medium");
  const [laps, setLaps] = useState(36);
  const [circuit, setCircuit] = useState<Circuit>("Monaco");
  const rate = COMPOUNDS[compound].rate;
  const oneStint = wear(rate, laps);
  const a = Math.floor(laps / 2);
  const split = wear(rate, a) + wear(rate, laps - a);
  const saved = oneStint - split;
  const pit = PIT[circuit];
  const net = saved - pit;
  const max = wear(COMPOUNDS.Soft.rate, 40);

  return (
    <LabFrame
      kicker="Try it"
      title="When does an extra stop pay?"
      intro="RI360 measures how much time each tyre loses per lap of age, and what a pit stop costs at each circuit. Pick a tyre, a stint and a circuit: splitting the stint in two saves wear, but the stop has to cost less than that."
    >
      <div className="grid grid-cols-1 gap-10 rounded-[1.25rem] bg-rc-deep/60 p-6 ring-1 ring-rc-almond/10 sm:p-8 lg:grid-cols-12">
        <div className="space-y-7 lg:col-span-5">
          <Segmented
            label="Tyre"
            options={Object.keys(COMPOUNDS) as Compound[]}
            value={compound}
            onChange={setCompound}
            render={(c) => (
              <>
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full ring-1 ring-rc-night/30" style={{ backgroundColor: COMPOUNDS[c].color }} />
                {c}
              </>
            )}
          />
          <label className="block">
            <span className="flex items-baseline justify-between text-sm text-rc-blue-300">
              Stint length <span className="font-heading text-lg tabular-nums text-rc-paper">{laps} laps</span>
            </span>
            <input
              type="range"
              min={6}
              max={40}
              value={laps}
              onChange={(e) => setLaps(Number(e.target.value))}
              className="rc-range mt-3 w-full"
            />
          </label>
          <label className="block">
            <span className="text-sm text-rc-blue-300">Circuit (median pit-stop cost)</span>
            <select
              value={circuit}
              onChange={(e) => setCircuit(e.target.value as Circuit)}
              className="mt-2 w-full cursor-pointer rounded-xl border border-rc-almond/20 bg-rc-night px-3.5 py-2.5 text-base text-rc-paper focus-visible:border-rc-blue focus-visible:outline-none"
            >
              {(Object.keys(PIT) as Circuit[]).map((c) => (
                <option key={c} value={c}>
                  {c}, {PIT[c].toFixed(1)}s
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="lg:col-span-7">
          <p className="text-sm text-rc-blue-300">Time lost to wear over {laps} laps</p>
          <ul className="mt-3 space-y-2.5">
            {(Object.keys(COMPOUNDS) as Compound[]).map((c) => {
              const v = wear(COMPOUNDS[c].rate, laps);
              return (
                <li key={c} className="grid grid-cols-[4.5rem_1fr_4rem] items-center gap-3 text-sm">
                  <span className={c === compound ? "text-rc-paper" : "text-rc-blue-300"}>{c}</span>
                  <span className="h-3 overflow-clip rounded-full bg-rc-night">
                    <span
                      className="block h-full origin-left rounded-full transition-[width] duration-300 ease-out"
                      style={{ width: `${(v / max) * 100}%`, backgroundColor: COMPOUNDS[c].color, opacity: c === compound ? 1 : 0.35 }}
                    />
                  </span>
                  <span className="text-right tabular-nums text-rc-paper">{v.toFixed(1)}s</span>
                </li>
              );
            })}
          </ul>

          <div className="mt-8 grid grid-cols-3 gap-px overflow-clip rounded-xl bg-rc-almond/10">
            {[
              { k: "Wear saved by splitting", v: `${saved.toFixed(1)}s` },
              { k: `Stop at ${circuit}`, v: `${pit.toFixed(1)}s` },
              { k: net >= 0 ? "Extra stop gains" : "Extra stop loses", v: `${Math.abs(net).toFixed(1)}s` },
            ].map((x, i) => (
              <div key={x.k} className="bg-rc-night p-4">
                <p className="text-xs leading-snug text-rc-blue-300">{x.k}</p>
                <p className={cn("mt-1 font-heading text-2xl font-semibold tabular-nums", i === 2 ? (net >= 0 ? "text-rc-foil" : "text-rc-margin") : "text-rc-paper")}>
                  {x.v}
                </p>
              </div>
            ))}
          </div>
          <p aria-live="polite" className="mt-4 text-base leading-relaxed text-rc-paper">
            {net >= 0
              ? `At ${circuit}, splitting ${laps} laps on the ${compound.toLowerCase()} into two stints saves more wear than the stop costs.`
              : `At ${circuit}, the stop costs more than the ${saved.toFixed(1)}s of wear it saves, so one stint is faster.`}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-rc-blue-300/80">
            Simplified: wear only, from RI360&apos;s median rates ({COMPOUNDS[compound].races} races for the {compound.toLowerCase()}). The real Strategy Lab also
            models fuel, compound pace and each race&apos;s own fit.
          </p>
        </div>
      </div>
    </LabFrame>
  );
}

/* ------------------------------------------------------------------ */
/* RCintel: mark family on three grounds                                */
/* ------------------------------------------------------------------ */

type Ground = "Night Slate" | "Off-White" | "Almond";
const GROUNDS: Record<Ground, { bg: string; dark: boolean }> = {
  "Night Slate": { bg: "var(--rc-night)", dark: true },
  "Off-White": { bg: "var(--rc-paper)", dark: false },
  Almond: { bg: "var(--rc-almond)", dark: false },
};
const MARKS = [
  { name: "Signature", dark: "rcintel-signature-foil-for-dark", light: "rcintel-signature-slate-for-light", min: 100, note: "The primary logo, for the website, decks, covers and invoices. Minimum 100 px or 28 mm wide." },
  { name: "Badge", dark: "rcintel-badge", light: "rcintel-badge", min: 64, note: "The capsule badge, from 64 px up. Below that the flat Badge takes over, down to a 16 px favicon." },
  { name: "Horizontal", dark: "rcintel-horizontal-for-dark", light: "rcintel-horizontal-for-light", min: 0, note: "The mark and name on one line, for wide, short spaces." },
  { name: "Monogram", dark: "rcintel-monogram-foil-for-dark", light: "rcintel-monogram-slate-for-light", min: 0, note: "Takes over from the Signature below 100 px wide, where the script would break." },
  { name: "Studio Stack", dark: "rcintel-stack-for-dark", light: "rcintel-stack-for-light", min: 0, note: "The mark above the studio name, for centred and square layouts." },
  { name: "Seal", dark: "rcintel-seal", light: "rcintel-seal", min: 0, note: "The circular studio seal." },
] as const;
const PALETTE = [
  { name: "Night Slate", share: 40, v: "var(--rc-night)", hex: "#1F2A36", role: "Main dark background" },
  { name: "Warm Off-White", share: 25, v: "var(--rc-paper)", hex: "#F3EEE5", role: "Main light background" },
  { name: "Blue-Gray", share: 15, v: "var(--rc-blue)", hex: "#7393B3", role: "Badge and accents. 2.8 : 1 on Off-White, so shapes only" },
  { name: "Almond", share: 12, v: "var(--rc-almond)", hex: "#E1D4C0", role: "Warm accent and third ground" },
  { name: "Deep Slate", share: 6, v: "var(--rc-deep)", hex: "#2B3A4C", role: "Raised dark surfaces" },
  { name: "Champagne Foil", share: 2, v: "var(--rc-foil)", hex: "#C9B89A", role: "A finish for special moments, never a fill" },
];

function MarkExplorer() {
  const [mark, setMark] = useState<(typeof MARKS)[number]["name"]>("Signature");
  const [ground, setGround] = useState<Ground>("Night Slate");
  const [swatch, setSwatch] = useState(0);
  const m = MARKS.find((x) => x.name === mark)!;
  const g = GROUNDS[ground];
  const file = `/brand/${g.dark ? m.dark : m.light}.svg`;

  return (
    <LabFrame
      kicker="Try it"
      title="Six marks. Pick one, change the ground."
      intro="The real files from Brand Kit v2. Each mark has one job and a size where it stops working; the strip underneath shows it shrinking."
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-7 lg:col-span-4">
          <Segmented label="Mark" options={MARKS.map((x) => x.name)} value={mark} onChange={setMark} />
          <Segmented label="Ground" options={Object.keys(GROUNDS) as Ground[]} value={ground} onChange={setGround} />
          <p aria-live="polite" className="text-base leading-relaxed text-rc-paper">
            <span className="font-semibold">{m.name}.</span> {m.note}
          </p>
        </div>

        <div className="lg:col-span-8">
          <div className="relative flex aspect-[16/10] items-center justify-center overflow-clip rounded-[1.25rem] ring-1 ring-rc-almond/12 transition-colors duration-500" style={{ backgroundColor: g.bg }}>
            <Image key={file} src={file} alt={`${m.name} on ${ground}`} width={520} height={320} className="h-auto max-h-[62%] w-auto max-w-[62%] animate-[rc-fade-in_0.4s_ease-out]" />
          </div>
          {/* Size strip: where the mark stops reading */}
          <div className="mt-4 grid grid-cols-4 gap-3">
            {[32, 64, 100, 180].map((w) => {
              const tooSmall = m.min > 0 && w < m.min;
              return (
                <div key={w} className="flex flex-col items-center gap-2 rounded-xl p-3 ring-1 ring-rc-almond/10" style={{ backgroundColor: g.bg }}>
                  <div className="flex h-16 items-center justify-center">
                    <Image src={file} alt="" width={w} height={w} style={{ width: w * 0.5 + "px", height: "auto" }} />
                  </div>
                  <span className={cn("rounded-full px-2 py-0.5 text-xs tabular-nums", g.dark ? "bg-rc-paper/10 text-rc-paper" : "bg-rc-night/10 text-rc-night")}>
                    {w} px{tooSmall ? ", too small" : ""}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-rc-blue-300/80">Shown at half scale.</p>
        </div>
      </div>

      {/* Palette in its fixed proportions */}
      <div className="mt-14">
        <p className="text-sm text-rc-blue-300">Six of the eight colours, in their fixed proportions (the other two are Blue-Gray tints for text)</p>
        <div className="mt-3 flex h-20 overflow-clip rounded-xl ring-1 ring-rc-almond/12">
          {PALETTE.map((p, i) => (
            <button
              key={p.name}
              type="button"
              onClick={() => setSwatch(i)}
              onMouseEnter={() => setSwatch(i)}
              aria-pressed={swatch === i}
              aria-label={`${p.name}, ${p.share}%`}
              className="relative h-full cursor-pointer transition-[filter] duration-200 hover:brightness-110 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rc-blue"
              style={{ width: `${p.share}%`, backgroundColor: p.v }}
            >
              {swatch === i && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-rc-blue" />}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="mt-3 text-base text-rc-paper">
          <span className="font-semibold">{PALETTE[swatch].name}</span>{" "}
          <span className="font-mono text-sm text-rc-foil">{PALETTE[swatch].hex}</span>{" "}
          <span className="text-rc-blue-300">
            {PALETTE[swatch].share}%. {PALETTE[swatch].role}.
          </span>
        </p>
      </div>
    </LabFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Portfolio: the old and new token sets on one hero                    */
/* ------------------------------------------------------------------ */

// Values read from each site (published in the portfolio case study).
const TOKENS = {
  old: { page: "#0b0b0f", accent: "#e10600", card: "#15151e", text: "#ffffff", radius: "0px" },
  new: { page: "#111111", accent: "#d94e34", card: "#111111", text: "#ede8df", radius: "16px" },
} as const;
const ROWS = [
  { k: "Page background", old: ["Near-black", "#0b0b0f"], next: ["Canvas", "#111111"] },
  { k: "Accent", old: ["Racing red", "#e10600"], next: ["Terracotta", "#d94e34"] },
  { k: "Card surface", old: ["Translucent navy", "#15151e"], next: ["Paper", "#f4efe6"] },
  { k: "Main text", old: ["White", "#ffffff"], next: ["Chalk / Ink", "#ede8df"] },
] as const;

function TokenSwitch() {
  const [v, setV] = useState<"old" | "new">("new");
  const t = TOKENS[v];
  const isNew = v === "new";

  return (
    <LabFrame
      kicker="Try it"
      title="Same content, two token sets"
      intro="The hero of each site rebuilt from its own design tokens. Switch between them to see what changing four colours, the typefaces and the corners does."
    >
      <div className="mb-5 flex gap-2" role="radiogroup" aria-label="Token set">
        {(["old", "new"] as const).map((x) => (
          <button
            key={x}
            type="button"
            role="radio"
            aria-checked={v === x}
            onClick={() => setV(x)}
            className={cn(
              "rc-pressable cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue",
              v === x ? "border-rc-almond bg-rc-almond text-rc-night" : "border-rc-almond/20 text-rc-almond hover:border-rc-almond/50"
            )}
          >
            {x === "old" ? "Old site" : "New site"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="flex aspect-[16/10] items-center justify-center p-6 transition-colors duration-500 sm:p-10 lg:col-span-7" style={{ backgroundColor: t.page, borderRadius: "1.25rem" }}>
          <div
            className="w-full max-w-md p-6 transition-[background-color,border-radius,border-color] duration-500 sm:p-8"
            style={{ backgroundColor: t.card, borderRadius: t.radius, border: `1px solid ${isNew ? "transparent" : "rgba(255,255,255,0.08)"}` }}
          >
            <p className="font-mono text-[11px]" style={{ color: isNew ? "#a3a3a8" : "#8a8a99" }}>
              {isNew ? "product engineer & designer" : "system_online :: engineering_control_active"}
            </p>
            <p
              className={cn("mt-3 leading-[0.95] transition-all duration-500", isNew ? "font-poster text-6xl uppercase tracking-tight" : "font-poster text-4xl uppercase")}
              style={{ color: t.text, textShadow: isNew ? "2px 2px 0 #111111, 4px 4px 0 #d94e34, 6px 6px 0 #d94e34" : undefined }}
            >
              {isNew ? (
                "Devarsh"
              ) : (
                <>
                  Devarsh <span style={{ color: t.accent }}>Kotak</span>
                </>
              )}
            </p>
            <p className="mt-3 text-base" style={{ color: isNew ? "#ede8df" : "#b8b8c4" }}>
              {isNew ? (
                <>
                  I design and build <em style={{ color: t.accent }}>websites</em>
                </>
              ) : (
                "Backend Engineer & IT Specialist"
              )}
            </p>
            <div className="mt-5 flex gap-2">
              <span className="px-4 py-2 text-xs font-medium text-white transition-[border-radius] duration-500" style={{ backgroundColor: t.accent, borderRadius: isNew ? "999px" : "0px" }}>
                {isNew ? "Start a project" : "VIEW PROJECTS"}
              </span>
              <span className="border px-4 py-2 text-xs transition-[border-radius] duration-500" style={{ borderColor: isNew ? "#ede8df40" : "#ffffff40", color: isNew ? "#ede8df" : "#ffffff", borderRadius: isNew ? "999px" : "0px" }}>
                {isNew ? "See the work" : "DOWNLOAD CV"}
              </span>
            </div>
          </div>
        </div>

        <dl className="divide-y divide-rc-almond/10 lg:col-span-5">
          {ROWS.map((r) => {
            const [name, hex] = isNew ? r.next : r.old;
            return (
              <div key={r.k} className="flex items-center justify-between gap-4 py-4">
                <dt className="text-sm text-rc-blue-300">{r.k}</dt>
                <dd className="flex items-center gap-3 text-right">
                  <span className="text-base text-rc-paper">{name}</span>
                  <span className="font-mono text-xs text-rc-foil">{hex}</span>
                  <span aria-hidden="true" className="h-6 w-6 rounded-md ring-1 ring-rc-almond/20 transition-colors duration-500" style={{ backgroundColor: hex }} />
                </dd>
              </div>
            );
          })}
          <div className="flex items-center justify-between gap-4 py-4">
            <dt className="text-sm text-rc-blue-300">Type</dt>
            <dd className="text-right text-base text-rc-paper">{isNew ? "Dela Gothic One, Unbounded, Archivo, Space Mono" : "Inter capitals, Roboto Mono"}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-4">
            <dt className="text-sm text-rc-blue-300">Corners</dt>
            <dd className="text-right text-base text-rc-paper">{isNew ? "12–22 px, pill buttons" : "Square, 0 px"}</dd>
          </div>
        </dl>
      </div>
      <p className="mt-4 text-sm text-rc-blue-300/80">A sketch from each site&apos;s tokens, not a screenshot. The real sections are in the comparison above.</p>
    </LabFrame>
  );
}
