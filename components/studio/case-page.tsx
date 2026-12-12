"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "@phosphor-icons/react";
import { CASE_STUDIES, STUDIO_INFO, type CaseStudy, type CaseStudyMedia } from "@/lib/studio-data";
import { StudyArt, STUDY_GROUND } from "@/components/studio/study-art";
import { CompareSlider } from "@/components/studio/compare-slider";
import { ScreensViewer } from "@/components/studio/screens-viewer";
import { CaseLab } from "@/components/studio/case-labs";
import { WorkCards } from "@/components/studio/work-cards";
import { CaseFilm } from "@/components/studio/case-film";
import { PillButton } from "@/components/studio/motion-primitives";
import { gsap, ScrollTrigger, SplitText, useGSAP, RISE } from "@/lib/gsap";
import { afterTransition } from "@/lib/horizon";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

/** Name for the hero: the short title without any "(…)" aside. */
const heroName = (s: CaseStudy) => s.shortTitle.replace(/\s*\(.*\)\s*$/, "");

/** Up to four distinct images to float around the hero. */
type HeroShot = { src: string; alt: string; bg?: string; mark?: boolean };

/**
 * Four hero images, one per slot, each matched to its slot's shape:
 *   A (top left) and D (bottom right) are wide desktop screens,
 *   B (top right) and C (bottom left) are tall phone screens.
 * Picks different pages for each so nothing repeats (the cover is usually
 * the home page, so the second screen comes from another page). If a study
 * has no second phone, C becomes a brand mark card instead.
 */
function heroShots(s: CaseStudy): HeroShot[] {
  const seen = new Set<string>();
  const first = (...ms: (CaseStudyMedia | undefined)[]) => {
    const m = ms.find((x) => x && !seen.has(x.src));
    if (m) seen.add(m.src);
    return m;
  };
  const a = first(s.cover, s.screens?.[0]?.desk);
  const d = first(s.screens?.[1]?.desk, s.screens?.[2]?.desk, s.plate);
  const b = first(s.screens?.[1]?.phone, s.screens?.[0]?.phone);
  const c = first(s.screens?.[2]?.phone, s.screens?.[3]?.phone);
  if (!a && !d && !b) return [];
  const mark: HeroShot = { src: "/brand/rcintel-monogram-foil-for-dark.svg", alt: "", bg: "var(--rc-night)", mark: true };
  return [a, b, c ?? mark, d].map((m) => (m && "width" in m ? { src: m.src, alt: m.alt } : (m as HeroShot | undefined) ?? mark));
}

/** Hero slots (desktop): position, width, shape and tilt. The name sits above them. */
const SPOTS = [
  "left-[3%] top-[21%] w-[min(24vw,380px)] aspect-[16/10] -rotate-[4deg]",
  "right-[5%] top-[11%] w-[min(10.5vw,170px)] aspect-[780/1688] rotate-[5deg]",
  "left-[13%] bottom-[7%] w-[min(9.5vw,150px)] aspect-[780/1688] rotate-[3deg]",
  "right-[8%] bottom-[8%] w-[min(23vw,360px)] aspect-[16/10] -rotate-[3deg]",
];
const SPEEDS = [-0.35, -0.6, -0.2, -0.45];

/**
 * Case study page, light base with dark bands:
 *  1. Colour hero: the project's colour (the flood from the work card lands
 *     here), its name huge, real screenshots floating and parallaxing.
 *  2. Intro: what it is, the meta, and a way to the live site.
 *  3. Results: metric cards slide in one by one and stack (pinned).
 *  4. A full-bleed image settling as it scrolls.
 *  5. The challenge as a statement that fills in word by word.
 *  6. The story: chapter cards beside a sticky image that changes with them.
 *  7. Dark band: before/after, the product page by page, the hands-on lab,
 *     details and caveats.
 *  8. More work: the other projects as colour cards.
 */
export function CasePage({ study }: { study: CaseStudy }) {
  const root = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);
  const shots = heroShots(study);
  const storyShots = [study.cover, ...(study.screens ?? []).map((s) => s.desk), study.plate].filter((m): m is CaseStudyMedia => !!m);
  const others = CASE_STUDIES.filter((s) => s.slug !== study.slug);
  const live = study.links.find((l) => /^live/i.test(l.label));
  const [lead, ...rest] = study.title.split(" — ");
  const headline = rest.join(" — ") || lead;
  const statement = study.glance.challenge.split(" ");
  const bleed = study.plate ?? study.cover;

  useGSAP(
    () => {
      const scope = root.current!;
      const motion = "(prefers-reduced-motion: no-preference)";

      // The hero animates straight away: it is what the visitor sees as the
      // colour flood fades.
      const mm = gsap.matchMedia(scope);
      mm.add(motion, () => {
        // 1. Hero entrance (after the colour flood fades) and parallax.
        const name = SplitText.create(".cp-name", { type: "lines,chars", mask: "lines" });
        gsap.from(name.chars, { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.025, delay: 0.35 });
        gsap.from(".cp-shot", {
          scale: 0.6,
          opacity: 0,
          rotation: (i) => (i % 2 ? 14 : -14),
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.08,
          delay: 0.5,
        });
        gsap.from(".cp-hero-meta > *", { opacity: 0, y: 12, duration: 0.8, stagger: 0.06, delay: 0.9 });
        gsap.utils.toArray<HTMLElement>(".cp-shot-move").forEach((el, i) =>
          gsap.to(el, { yPercent: SPEEDS[i % SPEEDS.length] * 100, ease: "none", scrollTrigger: { trigger: ".cp-hero", start: "top top", end: "bottom top", scrub: true } })
        );
        gsap.to(".cp-name", { scale: 0.86, opacity: 0.25, ease: "none", scrollTrigger: { trigger: ".cp-hero", start: "top top", end: "bottom top", scrub: true } });

        return () => name.revert();
      });

      // Everything below the fold is set up only after the transition has
      // finished, one section per idle moment. Building all of it at once
      // (SplitText plus a dozen ScrollTriggers measuring layout) froze the
      // page for 100-170 ms right as it opened.
      const later: gsap.MatchMedia[] = [];
      const task = (query: string, setup: () => void | (() => void)) => () => {
        const m = gsap.matchMedia(scope);
        m.add(query, setup);
        later.push(m);
      };
      const cancel = afterTransition([
        // 2. Intro rises in.
        task(motion, () => {
          const head = SplitText.create(".cp-headline", { type: "lines", mask: "lines" });
          gsap.from(head.lines, { yPercent: 105, duration: 1, ease: "expo.out", stagger: 0.07, scrollTrigger: { trigger: ".cp-intro", start: "top 75%" } });
          gsap.from(".cp-intro-fade", { opacity: 0, y: RISE.y, duration: RISE.duration, ease: RISE.ease, stagger: 0.06, scrollTrigger: { trigger: ".cp-intro", start: "top 70%" } });
          return () => head.revert();
        }),
        // 4-5. Full-bleed image settles; statement fills in word by word.
        task(motion, () => {
          // No zoom: the screenshot is shown at a size it can render sharply.
          gsap.fromTo(".cp-bleed-img", { y: 90, rotation: -3 }, { y: 0, rotation: 0, ease: "power2.out", scrollTrigger: { trigger: ".cp-bleed", start: "top 90%", end: "center 55%", scrub: 0.6 } });

          // 5. Statement fills in word by word.
          gsap.fromTo(".cp-word", { opacity: 0.14 }, { opacity: 1, stagger: 0.06, ease: "none", scrollTrigger: { trigger: ".cp-statement", start: "top 78%", end: "bottom 50%", scrub: true } });
        }),
        // Self-updating pipeline.
        task(motion, () => {
          // Self-updating pipeline: track draws in, steps rise, then a light
          // runs the loop for as long as the section is on screen.
          if (document.querySelector(".cp-auto")) {
            gsap.from(".cp-auto-line", { scaleX: 0, transformOrigin: "left center", duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: ".cp-auto", start: "top 70%" } });
            gsap.from(".cp-auto-step", { y: RISE.y, opacity: 0, duration: RISE.duration, ease: RISE.ease, stagger: 0.1, scrollTrigger: { trigger: ".cp-auto", start: "top 65%" } });
            const marks = gsap.utils.toArray<HTMLElement>(".cp-auto-glow");
            const lap = 4.8;
            const loop = gsap.timeline({ repeat: -1, repeatDelay: 0.8, paused: true });
            loop.fromTo(".cp-auto-dot", { left: "0%" }, { left: "100%", duration: lap, ease: "none" }, 0);
            marks.forEach((m, i) =>
              loop.fromTo(m, { scale: 0.6, opacity: 0 }, { scale: 1.8, opacity: 1, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out" }, (i * lap) / Math.max(1, marks.length - 1) - 0.1)
            );
            ScrollTrigger.create({ trigger: ".cp-auto", start: "top 80%", end: "bottom top", onToggle: (self) => (self.isActive ? loop.play() : loop.pause()) });
          }
        }),
        // Story cards rise as they arrive; the sticky image follows the chapter in view.
        task(motion, () => {
          gsap.utils.toArray<HTMLElement>(".cp-chapter").forEach((el) =>
            gsap.from(el, { y: RISE.y, opacity: 0, duration: RISE.duration, ease: RISE.ease, scrollTrigger: { trigger: el, start: "top 85%" } })
          );
        }),
        task("all", () => {
          gsap.utils.toArray<HTMLElement>(".cp-chapter").forEach((el, i) =>
            ScrollTrigger.create({ trigger: el, start: "top 60%", end: "bottom 60%", onToggle: (self) => self.isActive && setChapter(i) })
          );
        }),
        // 3. Results: cards deal out of a pile into a row (desktop).
        task("(min-width: 768px) and " + motion, () => {
          const cards = gsap.utils.toArray<HTMLElement>(".cp-stat");
          if (!cards.length) return;
          const counted = new Set<number>();
          const count = (i: number) => {
            if (counted.has(i)) return;
            counted.add(i);
            const el = cards[i].querySelector<HTMLElement>("[data-count]");
            if (!el) return;
            const target = Number(el.dataset.count);
            const dec = Number(el.dataset.decimals);
            const grouped = el.dataset.grouped === "1";
            const o = { v: 0 };
            gsap.to(o, { v: target, duration: 1.2, ease: "power3.out", onUpdate: () => (el.textContent = grouped ? Math.round(o.v).toLocaleString("en-US") : o.v.toFixed(dec)) });
          };
          // The cards wait as a tilted pile in the middle (visible from the
          // start), then deal out into a row as the section scrolls.
          const row = cards[0].parentElement!;
          const mid = (cards.length - 1) / 2;
          const toCentre = (el: HTMLElement) => row.offsetWidth / 2 - (el.offsetLeft + el.offsetWidth / 2);
          const tl = gsap.timeline({
            scrollTrigger: { trigger: ".cp-stats", start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true },
          });
          cards.forEach((c, i) => {
            tl.fromTo(
              c,
              { x: () => toCentre(c), y: (i - mid) * -6, rotation: (i - mid) * 5 },
              { x: 0, y: 0, rotation: (i % 2 ? 2 : -2) * (i ? 1 : 0.5), duration: 1, ease: "power2.inOut" },
              i * 0.12
            );
          });
          const st = ScrollTrigger.create({ trigger: ".cp-stats", start: "top 65%", once: true, onEnter: () => cards.forEach((_, i) => count(i)) });
          return () => {
            tl.kill();
            st.kill();
          };
        }),
      ]);

      return () => {
        cancel();
        later.forEach((m) => m.revert());
        mm.revert();
      };
    },
    { scope: root }
  );

  const meta = [
    { label: "Client", value: study.client },
    { label: "Role", value: study.role },
    { label: "Timeline", value: study.timeline },
    { label: "Discipline", value: study.tags.join(" / ") },
  ];

  return (
    <div ref={root} className="bg-rc-paper text-rc-night">
      {/* 1. Colour hero */}
      <header className="cp-hero relative flex min-h-[100svh] flex-col overflow-clip" style={{ backgroundColor: study.accent.bg, color: study.accent.ink }}>
        <div className="relative z-20 mx-auto w-full max-w-6xl px-4 pt-28 sm:px-6 lg:px-8">
          <Link
            href="/work"
            className="group inline-flex items-center gap-2 rounded-full bg-current/10 px-3.5 py-1.5 text-sm transition-colors hover:bg-current/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
          >
            <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" weight="bold" />
            All work
          </Link>
        </div>

        {/* Floating screenshots (desktop) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block">
          {shots.map((m, i) => (
            <div key={`${i}-${m.src}`} className={cn("cp-shot-move absolute will-change-transform", SPOTS[i].split(" ").filter((c) => /^(left|right|top|bottom)-/.test(c)).join(" "))}>
              <div
                className={cn("cp-shot relative flex items-center justify-center overflow-clip rounded-[1rem] shadow-[0_30px_60px_-25px_rgba(0,0,0,0.5)] ring-1 ring-black/5", SPOTS[i].split(" ").filter((c) => !/^(left|right|top|bottom)-/.test(c)).join(" "))}
                style={m.bg ? { backgroundColor: m.bg } : undefined}
              >
                {m.mark ? (
                  <Image src={m.src} alt="" width={160} height={120} unoptimized className="h-auto w-[70%]" />
                ) : (
                  <Image src={m.src} alt="" fill sizes="380px" priority={i < 2} className="object-cover object-top" />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* No screenshots (e.g. a private client build): the project's illustrated card instead */}
        {shots.length === 0 && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block">
            <div className="cp-shot-move absolute right-[7%] top-[10%]">
              <div className="cp-shot @container relative aspect-[3/4] w-[min(12vw,190px)] rotate-[5deg] overflow-clip rounded-[1rem] shadow-[0_30px_60px_-25px_rgba(0,0,0,0.45)]" style={{ backgroundColor: STUDY_GROUND[study.slug] }}>
                <StudyArt study={study} sizes="260px" />
              </div>
            </div>
          </div>
        )}

        <div className="pointer-events-none relative z-20 flex flex-1 items-center justify-center px-4 py-16">
          <h1 className="cp-name text-center font-heading text-[clamp(3.5rem,12.5vw,13rem)] font-semibold leading-[0.86] tracking-[-0.065em] [overflow-wrap:anywhere]">
            {heroName(study)}
          </h1>
        </div>

        {/* Phones: one shot under the name */}
        {shots.length === 0 && (
          <div aria-hidden="true" className="@container relative mx-auto mb-12 aspect-[3/4] w-[46%] rotate-[3deg] overflow-clip rounded-[1rem] shadow-[0_24px_50px_-24px_rgba(0,0,0,0.45)] md:hidden" style={{ backgroundColor: STUDY_GROUND[study.slug] }}>
            <StudyArt study={study} sizes="60vw" />
          </div>
        )}
        {shots[1] && !shots[1].mark && (
          <div aria-hidden="true" className="pointer-events-none absolute bottom-16 right-5 z-10 aspect-[780/1688] w-[24%] rotate-[6deg] overflow-clip rounded-xl shadow-[0_20px_40px_-18px_rgba(0,0,0,0.55)] ring-1 ring-black/10 md:hidden">
            <Image src={shots[1].src} alt="" fill sizes="25vw" className="object-cover object-top" />
          </div>
        )}
        {shots[0] && !shots[0].mark && (
          <div className="relative mb-6 ml-4 mr-12 aspect-[16/10] -rotate-[2deg] overflow-clip rounded-[1rem] shadow-[0_24px_50px_-24px_rgba(0,0,0,0.5)] md:hidden">
            <Image src={shots[0].src} alt={shots[0].alt} fill sizes="100vw" priority className="object-cover object-top" />
          </div>
        )}

        <div className="cp-hero-meta relative z-20 mx-auto flex w-full max-w-6xl items-end justify-between gap-6 px-4 pb-8 text-sm sm:px-6 lg:px-8">
          <span>{study.category}</span>
          <span className="tabular-nums">{study.year}</span>
        </div>
      </header>

      {/* 2. Intro */}
      <section className="cp-intro mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 py-28 sm:px-6 lg:grid-cols-12 lg:px-8">
        <dl className="grid grid-cols-2 content-start gap-x-6 gap-y-5 lg:col-span-4 lg:grid-cols-1">
          {meta.map((m) => (
            <div key={m.label} className="cp-intro-fade">
              <dt className="text-sm text-rc-blue-700">{m.label}</dt>
              <dd className="mt-1 text-base leading-snug">{m.value}</dd>
            </div>
          ))}
        </dl>
        <div className="lg:col-span-8">
          <h2 className="cp-headline font-heading text-[clamp(2.25rem,5vw,4.25rem)] font-semibold leading-[1] tracking-[-0.05em]">{headline}</h2>
          <p className="cp-intro-fade mt-8 max-w-2xl text-xl leading-relaxed text-rc-deep">{study.summary}</p>
          <div className="cp-intro-fade mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            {live && (
              <a
                href={live.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group rc-pressable inline-flex items-center gap-2 rounded-full bg-rc-night py-1.5 pl-5 pr-1.5 text-sm font-medium text-rc-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue"
              >
                Visit the {live.label.toLowerCase()}
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rc-paper/15 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                  <ArrowUpRight className="h-4 w-4" weight="bold" />
                </span>
              </a>
            )}
            {study.links
              .filter((l) => l !== live)
              .map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm underline decoration-rc-night/30 underline-offset-4 md:min-h-0 hover:decoration-rc-night focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue">
                  {l.label}
                </a>
              ))}
          </div>
          <ul className="cp-intro-fade mt-10 flex flex-wrap gap-1.5">
            {study.stack.map((t) => (
              <li key={t} className="rc-chip rounded-full bg-rc-almond/60 px-3 py-1 text-sm">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2b. Launch film */}
      {study.films?.[0] && <CaseFilm film={study.films[0]} variant="launch" />}

      {/* 3. Results */}
      {study.metrics.length > 0 && (
        <section aria-labelledby="cp-stats-title" className="cp-stats relative md:h-[190vh]">
          <div className="md:sticky md:top-0 md:flex md:h-[100svh] md:flex-col md:justify-center">
            <div className="mx-auto flex w-full max-w-6xl flex-wrap items-end justify-between gap-4 px-4 sm:px-6 lg:px-8">
              <h2 id="cp-stats-title" className="font-heading text-[clamp(2.25rem,5vw,4.25rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
                By the numbers
              </h2>
              <p className="max-w-xs text-sm leading-relaxed text-rc-blue-700">Each figure comes from the project itself.</p>
            </div>
            <div className="relative mx-auto mt-10 grid w-full max-w-6xl grid-cols-2 gap-3 px-4 sm:px-6 md:flex md:justify-center md:gap-0 lg:px-8">
              {study.metrics.map((m, i) => {
                const p = parseMetric(m.value);
                return (
                  <div
                    key={m.label}
                    className={cn("cp-stat flex will-change-transform aspect-[4/5] flex-col justify-between rounded-[1.25rem] bg-rc-card p-5 shadow-[0_24px_50px_-24px_rgba(31,42,54,0.45)] ring-1 ring-rc-night/5 md:w-[clamp(220px,23vw,300px)] md:p-7", i > 0 && "md:-ml-10")}
                    style={{ zIndex: i + 1 }}
                  >
                    <p className="font-heading text-[clamp(1.75rem,3.4vw,3.25rem)] font-semibold leading-none tracking-[-0.05em] tabular-nums md:pr-8">
                      {p ? (
                        <>
                          <span data-count={p.target} data-decimals={p.decimals} data-grouped={p.grouped ? "1" : "0"}>
                            {m.value.replace(p.suffix, "")}
                          </span>
                          {p.suffix}
                        </>
                      ) : (
                        m.value
                      )}
                    </p>
                    <div>
                      <p className="text-base font-medium">{m.label}</p>
                      {m.detail && <p className="mt-1 text-sm leading-snug text-rc-blue-700">{m.detail}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 4. Full-bleed image */}
      {bleed && (
        <figure className="cp-bleed mx-2 mt-16 overflow-clip rounded-[2rem] px-4 py-16 sm:mx-4 sm:py-24" style={{ backgroundColor: study.accent.bg, color: study.accent.ink }}>
          {/* Capped near the capture's own width so it stays sharp */}
          <div
            className="cp-bleed-img relative mx-auto will-change-transform aspect-[16/10] w-full overflow-clip rounded-[1rem] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.55)] ring-1 ring-black/10"
            style={{ maxWidth: `min(880px, ${Math.round(bleed.width * 0.66)}px)`, backgroundColor: STUDY_GROUND[study.slug] }}
          >
            <Image src={bleed.src} alt={bleed.alt} fill quality={90} sizes="880px" className="object-cover object-top" />
          </div>
          {bleed.caption && <figcaption className="mx-auto mt-6 max-w-xl text-center text-sm opacity-85">{bleed.caption}</figcaption>}
        </figure>
      )}

      {/* 5. The challenge, word by word */}
      <section className="mx-auto max-w-6xl px-4 py-32 sm:px-6 lg:px-8">
        <p className="w-fit rounded-full px-3.5 py-1 text-sm" style={{ backgroundColor: study.accent.bg, color: study.accent.ink }}>
          The challenge
        </p>
        <p className="cp-statement mt-8 font-heading text-[clamp(2rem,4.6vw,4rem)] font-semibold leading-[1.05] tracking-[-0.045em]">
          {statement.map((w, i) => (
            <span key={i} className="cp-word">
              {w}{" "}
            </span>
          ))}
        </p>
        <div className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-2">
          <div>
            <p className="text-sm text-rc-blue-700">What I did</p>
            <p className="mt-3 text-xl leading-relaxed">{study.glance.approach}</p>
          </div>
          <div>
            <p className="text-sm text-rc-blue-700">The outcome</p>
            <p className="mt-3 text-xl leading-relaxed">{study.glance.outcome}</p>
          </div>
        </div>
      </section>

      {/* 5b. A process that runs on its own */}
      {study.autopilot && (
        <section aria-labelledby="cp-auto-title" className="cp-auto mx-2 mb-28 rounded-[2rem] bg-rc-night px-4 py-24 text-rc-paper sm:mx-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-rc-paper/8 px-3.5 py-1 text-sm text-rc-almond">
              <span className="relative flex h-2 w-2">
                <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full opacity-75 motion-reduce:hidden" style={{ backgroundColor: study.accent.bg }} />
                <span className="relative h-2 w-2 rounded-full" style={{ backgroundColor: study.accent.bg }} />
              </span>
              Runs on its own
            </p>
            <h2 id="cp-auto-title" className="mt-6 max-w-3xl font-heading text-[clamp(2.25rem,5vw,4.25rem)] font-semibold leading-[0.98] tracking-[-0.05em]">
              {study.autopilot.title}
            </h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-rc-blue-300">{study.autopilot.intro}</p>

            {/* Track with a light that runs the loop (desktop) */}
            <div aria-hidden="true" className="relative mt-16 hidden h-4 md:block">
              <div className="cp-auto-line absolute inset-x-[12.5%] top-1/2 h-px -translate-y-1/2 bg-rc-almond/25" />
              <div className="absolute inset-x-[12.5%] top-1/2 -translate-y-1/2">
                {study.autopilot.steps.map((_, i, all) => (
                  <span key={i} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${(i / (all.length - 1)) * 100}%` }}>
                    <span className="cp-auto-glow absolute -inset-2 rounded-full opacity-0 blur-[3px]" style={{ backgroundColor: study.accent.bg }} />
                    <span className="relative block h-3 w-3 rounded-full border-2 border-rc-night bg-rc-almond" />
                  </span>
                ))}
                <span className="cp-auto-dot absolute top-1/2 h-2 w-8 -translate-x-full -translate-y-1/2 rounded-full motion-reduce:hidden" style={{ background: `linear-gradient(90deg, transparent, ${study.accent.bg})` }} />
              </div>
            </div>

            <ol className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-4">
              {study.autopilot.steps.map((step, i) => (
                <li key={step.label} className="cp-auto-step rounded-[1.25rem] bg-rc-deep p-6">
                  <p className="text-sm tabular-nums text-rc-foil">{pad(i + 1)}</p>
                  <p className="mt-3 font-heading text-xl font-semibold leading-tight tracking-[-0.02em]">{step.label}</p>
                  <p className="mt-3 text-sm leading-relaxed text-rc-blue-300">{step.detail}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-col gap-4 border-t border-rc-almond/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-2xl text-sm leading-relaxed text-rc-blue-300">
                <span aria-hidden="true">↻ </span>
                {study.autopilot.note}
              </p>
              {live && (
                <a
                  href={live.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-2 text-sm text-rc-paper underline decoration-rc-almond/40 underline-offset-4 hover:decoration-rc-almond focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue"
                >
                  See today&apos;s totals on the live site
                  <ArrowUpRight className="rc-arrow h-3.5 w-3.5" weight="bold" />
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 6. The story */}
      <section aria-label="The story" className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 pb-32 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="hidden lg:col-span-6 lg:block">
          <div className="sticky top-24 aspect-[4/5] overflow-clip rounded-[1.5rem] shadow-[0_30px_60px_-30px_rgba(31,42,54,0.5)]" style={{ backgroundColor: STUDY_GROUND[study.slug] }}>
            {storyShots.length ? (
              storyShots.map((m, i) => (
                <Image
                  key={m.src + i}
                  src={m.src}
                  alt={i === chapter % storyShots.length ? m.alt : ""}
                  fill
                  sizes="50vw"
                  className={cn("object-cover object-top transition-[opacity,transform] duration-700 ease-out", i === chapter % storyShots.length ? "scale-100 opacity-100" : "scale-105 opacity-0")}
                />
              ))
            ) : (
              <div className="@container absolute inset-0">
                <StudyArt study={study} />
              </div>
            )}
          </div>
        </div>
        <div className="space-y-6 lg:col-span-6 lg:-ml-16 lg:pt-40">
          {study.sections.map((s, i) => {
            const tinted = i % 2 === 0;
            return (
              <article
                key={s.heading}
                className="cp-chapter relative z-10 rounded-[1.5rem] p-7 shadow-[0_24px_50px_-28px_rgba(31,42,54,0.5)] sm:p-9"
                style={tinted ? { backgroundColor: study.accent.bg, color: study.accent.ink } : { backgroundColor: "var(--rc-card)" }}
              >
                <p className="text-sm tabular-nums opacity-70">{pad(i + 1)}</p>
                <h3 className="mt-3 font-heading text-[clamp(1.6rem,2.6vw,2.25rem)] font-semibold leading-[1.05] tracking-[-0.04em]">{s.heading}</h3>
                <p className="mt-5 text-lg leading-relaxed opacity-90">{s.body}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* 6b. Campaign film */}
      {study.films?.[1] && (
        <div className="mb-6">
          <CaseFilm film={study.films[1]} variant="campaign" />
        </div>
      )}

      {/* 7. Dark band: the work, interactively */}
      <div className="mx-2 overflow-clip rounded-[2rem] bg-rc-night pb-28 text-rc-paper sm:mx-4">
        {study.compares && (
          <section aria-labelledby="cp-compare-title" className="mx-auto max-w-6xl px-4 pt-28 sm:px-6 lg:px-8">
            <h2 id="cp-compare-title" className="font-heading text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">
              {study.compares.title}
            </h2>
            <p className="mb-8 mt-3 max-w-2xl text-base leading-relaxed text-rc-blue-300">{study.compares.intro}</p>
            <CompareSlider items={study.compares.items} />
          </section>
        )}
        {study.screens && study.screens.length > 0 && <ScreensViewer screens={study.screens} site={siteOf(study)} />}
        {study.lab && <CaseLab lab={study.lab} />}

        <section className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 pt-28 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em]">Details worth noticing</h2>
            <ul className="mt-6 space-y-4">
              {study.visualHighlights.map((h) => (
                <li key={h} className="flex gap-3 text-base leading-relaxed text-rc-blue-300">
                  <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rc-foil" />
                  {h}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-6">
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em]">Honest caveats</h2>
            <p className="mt-6 text-base leading-[1.75] text-rc-blue-300">{study.impactCaveat}</p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-5 rounded-[1.5rem] bg-rc-deep p-8 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-heading text-2xl font-semibold">Want the full story?</h2>
              <p className="mt-1 max-w-md text-sm leading-relaxed text-rc-blue-300">Trade-offs, dead ends and the decisions behind the build, in a short walkthrough.</p>
            </div>
            <PillButton href={`mailto:${STUDIO_INFO.email}?subject=${encodeURIComponent(`Walkthrough request: ${study.shortTitle}`)}`} variant="almond" external>
              Email RCintel
            </PillButton>
          </div>
        </section>
      </div>

      {/* 8. More work */}
      <WorkCards studies={others} title="More work." lede={`${others.length} more case studies.`} level="h2" className="pt-24 sm:pt-28" />
    </div>
  );
}

function siteOf(study: CaseStudy) {
  const href = study.links.find((l) => /^live/i.test(l.label))?.href ?? study.links[0]?.href;
  try {
    return href ? new URL(href).hostname.replace(/^www\./, "") : study.shortTitle;
  } catch {
    return study.shortTitle;
  }
}

/** "172,337" | "0.46s" | "100%" | "4.6 MB" -> count-up parts; anything else stays static. */
function parseMetric(value: string) {
  const m = value.match(/^(\d[\d,]*(?:\.\d+)?)(\D*)$/);
  if (!m) return null;
  const raw = m[1];
  return { target: Number(raw.replace(/,/g, "")), decimals: raw.includes(".") ? raw.split(".")[1].length : 0, grouped: raw.includes(","), suffix: m[2] };
}
