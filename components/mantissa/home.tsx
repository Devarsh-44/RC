import Link from "next/link";
import Image from "next/image";
import { MnShell } from "./shell";
import { CaseTile } from "./case-tile";
import { NameDigits } from "./name-digits";
import { CASE_STUDIES, SERVICES, STUDIO_INFO } from "@/lib/studio-data";
import { body, btnLine, btnObsidian, btnPearl, grid, h1, h2, label, nn, pearlTile, textLink, tile } from "./ui";

/**
 * Mantissa home, built from the logo board: a bento of graphite and pearl
 * tiles on obsidian. Neon only as points: the lockup's point, the dot in the
 * name tile and the decimal point of 2.30103. One motion moment: the digits.
 */

const PROCESS = [
  { n: "01", word: "Sketch", line: "Pencil first, on grid paper." },
  { n: "02", word: "Draw", line: "One shape, redrawn until it holds." },
  { n: "03", word: "System", line: "Type, colour, spacing, motion." },
  { n: "04", word: "Screens", line: "Every state, desktop and phone." },
  { n: "05", word: "Ship", line: "Built, launched, looked after." },
];

/** The board's neon dot in concentric rings. */
function Rings() {
  return (
    <svg viewBox="0 0 240 240" aria-hidden="true" className="h-auto w-full max-w-[240px]">
      <g fill="none" stroke="#8A8D92" strokeOpacity="0.25" strokeWidth="1">
        <line x1="0" y1="120" x2="240" y2="120" />
        <line x1="120" y1="0" x2="120" y2="240" />
        <circle cx="120" cy="120" r="108" />
        <circle cx="120" cy="120" r="72" />
        <circle cx="120" cy="120" r="40" />
      </g>
      <circle cx="120" cy="120" r="20" fill="#E7FF40" />
    </svg>
  );
}

export function MantissaHome() {
  const [lead, ...rest] = CASE_STUDIES;

  return (
    <MnShell>
      <noscript>
        <style>{".mn-digits .mn-d{opacity:1!important;transform:none!important}"}</style>
      </noscript>

      <div className={`${grid} auto-rows-[minmax(150px,auto)]`}>
        {/* Hero, with the one soft fall the brand book allows. */}
        <section
          aria-labelledby="hero-h"
          className={`${tile} justify-between bg-[linear-gradient(180deg,var(--color-mn-obsidian)_0%,var(--color-mn-graphite)_100%)] md:col-span-6 xl:col-span-8 xl:col-start-5 xl:row-span-2 xl:row-start-1`}
        >
          <div className="flex items-center justify-between gap-4">
            <p className={label}>Mantissa · Design studio</p>
            <p className={label}>{STUDIO_INFO.launchDate}</p>
          </div>
          <h1 id="hero-h" className={`${h1} max-w-[11em]`}>
            The small thing that makes the whole thing exact.
          </h1>
          <div className="grid gap-6">
            <p className={`${body} text-mn-pearl/85`}>{STUDIO_INFO.tagline} One person, from the first pencil line to the shipped screen.</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/work" className={btnPearl}>
                See the work
              </Link>
              <Link href="/start" className={btnLine}>
                Start a project
              </Link>
            </div>
          </div>
        </section>

        {/* Poster: the mark, cropped huge, as on the board's first tile. */}
        <section aria-label="The Mantissa mark" className={`relative min-h-[340px] overflow-hidden rounded-[22px] bg-mn-pearl text-mn-obsidian md:col-span-3 xl:col-span-4 xl:col-start-1 xl:row-span-2 xl:row-start-1`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/mantissa/mantissa-mark-obsidian.svg"
            alt=""
            className="pointer-events-none absolute left-[-38%] top-[-14%] h-auto w-[210%] max-w-none select-none"
          />
          <p className={`${label} absolute bottom-6 left-6 text-mn-obsidian/70`}>Mark · 2026</p>
        </section>

        {/* The name */}
        <section aria-labelledby="name-h" className={`${tile} items-start md:col-span-3 xl:col-span-4 xl:row-span-2`}>
          <div className="flex w-full items-start justify-between gap-4">
            <p className={label}>The name</p>
            <p className={label}>man-TISS-uh</p>
          </div>
          <div className="grid w-full place-items-center py-2">
            <Rings />
          </div>
          <div className="mt-auto grid gap-4">
            <p className={label}>log 200 =</p>
            <NameDigits />
            <p id="name-h" className="text-[15px] leading-[24px] text-mn-pearl/85">
              The 2 says how big. The digits after the point say exactly which number. Those digits are the mantissa. The studio is named after them.
            </p>
          </div>
        </section>

        {/* Lead case study */}
        <CaseTile study={lead} index={0} size="lg" className="md:col-span-6 xl:col-span-8 xl:row-span-2" />

        {/* Process on grid paper, like the sketch-to-mark strip. */}
        <section aria-labelledby="process-h" className={`${pearlTile} mn-paper md:col-span-6 xl:col-span-8`}>
          <div className="flex items-start justify-between gap-4">
            <p className={`${label} text-mn-obsidian/60`}>How a project goes</p>
            <Link href="/services" className={`${label} text-mn-obsidian ${textLink}`}>
              Services
            </Link>
          </div>
          <h2 id="process-h" className={`${h2} max-w-[14em]`}>
            From a pencil line to a shipped screen.
          </h2>
          <ol className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            {PROCESS.map((p, i) => (
              <li key={p.n} className="grid content-start gap-3">
                <div className="grid aspect-square place-items-center overflow-hidden rounded-[14px] border border-mn-obsidian/10 bg-mn-pearl">
                  {i === 0 ? (
                    <Image src="/mantissa/sketch-m.webp" alt="Devarsh's first pencil sketch of the m" width={600} height={600} sizes="160px" className="h-full w-full object-cover mix-blend-multiply" />
                  ) : i === 4 ? (
                    <span className="grid h-[62%] w-[62%] place-items-center rounded-[22%] bg-mn-obsidian">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/mantissa/mantissa-mark-pearl.svg" alt="" className="h-auto w-[62%]" />
                    </span>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src="/mantissa/mantissa-mark-obsidian.svg" alt="" className="h-auto" style={{ width: `${[0, 58, 66, 46][i]}%`, opacity: [1, 0.55, 1, 1][i] }} />
                  )}
                </div>
                <p className="font-mono text-[11px] tracking-[0.12em] text-mn-obsidian/55">{p.n}</p>
                <p className="-mt-2 text-[15px] font-medium">{p.word}</p>
                <p className="-mt-2 text-[13px] leading-[20px] text-mn-obsidian/65">{p.line}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Services */}
        <section aria-labelledby="what-h" className={`${tile} md:col-span-6 xl:col-span-4`}>
          <p id="what-h" className={label}>What I do</p>
          <ul className="border-t border-mn-ash/20">
            {SERVICES.map((s, i) => (
              <li key={s.id} className="grid grid-cols-[32px_1fr] gap-2 border-b border-mn-ash/20 py-3">
                <span className={label}>{nn(i)}</span>
                <span className="text-[15px]">{s.title}</span>
              </li>
            ))}
          </ul>
          <Link href="/services" className={`${label} mt-auto text-mn-pearl ${textLink}`}>
            All services
          </Link>
        </section>

        {/* The rest of the work */}
        {rest.map((s, i) => (
          <CaseTile key={s.slug} study={s} index={i + 1} className="md:col-span-3 xl:col-span-4" />
        ))}

        {/* Instagram, as the board's phone */}
        <section aria-labelledby="ig-h" className="relative flex min-w-0 flex-col items-center gap-6 overflow-hidden rounded-[22px] border border-mn-ash/20 bg-mn-graphite px-6 pt-6 text-mn-pearl sm:px-8 sm:pt-8 md:col-span-3 xl:col-span-4">
          <p className={`${label} self-start`}>Instagram</p>
          <a
            href={STUDIO_INFO.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto block w-full max-w-[260px] rounded-t-[34px] border border-b-0 border-mn-ash/30 bg-mn-obsidian px-4 pb-0 pt-3"
          >
            <span aria-hidden="true" className="mx-auto mb-4 block h-5 w-20 rounded-full bg-mn-graphite" />
            <span className="flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-mn-ash/40 bg-mn-obsidian">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/mantissa/mantissa-mark-pearl.svg" alt="" className="h-auto w-6" />
              </span>
              <span className="grid">
                <span id="ig-h" className="text-[14px] font-medium">{STUDIO_INFO.instagramHandle}</span>
                <span className="text-[12px] text-mn-ash">Design studio</span>
              </span>
            </span>
            <span className="mt-3 block text-[12px] leading-[18px] text-mn-pearl/80">{STUDIO_INFO.tagline}</span>
            <span aria-hidden="true" className="mt-4 grid grid-cols-3 gap-0.5">
              <span className="grid aspect-square place-items-center bg-mn-graphite">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/mantissa/mantissa-mark-pearl.svg" alt="" className="h-auto w-[44%]" />
              </span>
              <span className="grid aspect-square place-items-center bg-mn-pearl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/mantissa/mantissa-lockup-light.svg" alt="" className="h-auto w-[80%]" />
              </span>
              <span className="grid aspect-square place-items-center bg-mn-graphite">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/mantissa/mantissa-mark-pearl.svg" alt="" className="h-auto w-[34%]" />
              </span>
            </span>
            <span className="sr-only">Follow Mantissa on Instagram</span>
          </a>
        </section>

        {/* About */}
        <section aria-labelledby="who-h" className={`${tile} md:col-span-6 xl:col-span-4`}>
          <p className={label}>Who you work with</p>
          <div className="grid grid-cols-[88px_1fr] items-end gap-4">
            <div className="overflow-hidden rounded-[14px] border border-mn-ash/20">
              <Image src="/about/poster-devarsh.jpg" alt={`A poster with ${STUDIO_INFO.founder}'s name set large behind a portrait`} width={1000} height={1333} sizes="88px" className="h-auto w-full" />
            </div>
            <div>
              <h2 id="who-h" className="font-display text-[28px] leading-[1.1]">{STUDIO_INFO.founder}</h2>
              <p className="text-[14px] text-mn-ash">{STUDIO_INFO.founderRole}</p>
            </div>
          </div>
          <p className="text-[15px] leading-[24px] text-mn-pearl/85">You brief one person, and the same hands carry it from Figma to production code.</p>
          <Link href="/about" className={`${label} mt-auto text-mn-pearl ${textLink}`}>
            About the studio
          </Link>
        </section>

        {/* Contact, the board's app-icon tile */}
        <section aria-labelledby="talk-h" className={`${pearlTile} md:col-span-6 xl:col-span-8 sm:flex-row sm:items-end sm:justify-between`}>
          <div className="grid gap-6">
            <p className={`${label} text-mn-obsidian/60`}>Start a project</p>
            <h2 id="talk-h" className={`${h2} max-w-[12em]`}>
              Tell me what has to be exact.
            </h2>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/start" className={btnObsidian}>
                Send a brief
              </Link>
              <a href={`mailto:${STUDIO_INFO.email}`} className={`text-[15px] ${textLink}`}>
                {STUDIO_INFO.email}
              </a>
            </div>
          </div>
          <span aria-hidden="true" className="grid h-28 w-28 shrink-0 place-items-center rounded-[28px] bg-mn-obsidian sm:h-36 sm:w-36 sm:rounded-[34px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/mantissa/mantissa-mark-pearl.svg" alt="" className="h-auto w-[60%]" />
          </span>
        </section>
      </div>
    </MnShell>
  );
}
