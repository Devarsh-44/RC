"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "@phosphor-icons/react";
import { CASE_STUDIES, STUDIO_INFO, type CaseStudy, type CaseStudyMedia } from "@/lib/studio-data";
import { StudyArt, STUDY_GROUND } from "@/components/studio/study-art";
import { CompareSlider } from "@/components/studio/compare-slider";
import { ScreensViewer } from "@/components/studio/screens-viewer";
import { CaseLab } from "@/components/studio/case-labs";
import { SwirlCloud } from "@/components/studio/swirl-cloud";
import { PillButton } from "@/components/studio/motion-primitives";
import { gsap, ScrollTrigger, SplitText, useGSAP, RISE } from "@/lib/gsap";
import { afterTransition } from "@/lib/horizon";

const pad = (n: number) => String(n).padStart(2, "0");

/** Name for the hero: the short title without any "(…)" aside. */
const heroName = (s: CaseStudy) => s.shortTitle.replace(/\s*\(.*\)\s*$/, "");

/** Body copy on every case study: one size, one measure. */
const BODY = "max-w-[62ch] text-[1.125rem] leading-[1.6] sm:text-[1.1875rem]";
/** Small mono labels above blocks. */
const KICKER = "font-mono text-xs uppercase tracking-[0.18em]";

/**
 * Case study page, one layout for every project, built as a run of poster
 * bands on an 8-column grid:
 *  1. Colour hero, two screens tall: the project's name set huge at the
 *     bottom left, and its picture waiting small in the top right. As you
 *     scroll the picture grows out of the corner to a framed size that stays sharp,
 *     the name scrolls away and swirl clouds fill the colour around it.
 *  2. Dark band: the project in one big line, then a picture on the left
 *     and the brief, the idea and the outcome on the right.
 *  3. The numbers, one per row: figure on the left, what it means on the right.
 *  4. How it came together, chapter by chapter on paper, and a framed
 *     picture that drifts as it passes.
 *  5. The work itself: the self-running pipeline, before/after,
 *     screens and the hands-on lab.
 *  6. Next project: the next study's colour, name and picture, one click away.
 */
export function CasePage({ study }: { study: CaseStudy }) {
  const root = useRef<HTMLDivElement>(null);
  const index = CASE_STUDIES.findIndex((s) => s.slug === study.slug);
  const next = CASE_STUDIES[(index + 1) % CASE_STUDIES.length];
  const live = study.links.find((l) => /^live/i.test(l.label));
  const [lead, ...rest] = study.title.split(" — ");
  const headline = rest.join(" — ") || lead;
  const heroImg = study.cover;
  const introImg: CaseStudyMedia | undefined = study.screens?.[1]?.desk ?? study.screens?.[0]?.desk ?? study.plate ?? study.cover;
  const bleed = study.plate ?? study.cover;
  const ideas = [
    { title: "The brief", body: study.glance.challenge },
    { title: "The idea", body: study.glance.approach },
    { title: "The outcome", body: study.glance.outcome },
  ];
  const meta = [
    { label: "Client", value: study.client },
    { label: "Role", value: study.role },
    { label: "Timeline", value: study.timeline },
    { label: "Discipline", value: study.tags.join(" / ") },
  ];

  useGSAP(
    () => {
      const scope = root.current!;
      const motion = "(prefers-reduced-motion: no-preference)";

      // 1. Hero: the name rises in and the picture pops into its corner.
      // Scrolling grows the picture to a framed size it can show sharply
      // (never full screen), the name scrolls away and clouds drift in.
      const mm = gsap.matchMedia(scope);
      mm.add(
        { motion, phone: "(max-width: 767px)" },
        (ctx) => {
          if (!ctx.conditions?.motion) return;
          const name = SplitText.create(scope.querySelectorAll(".cp-name"), { type: "lines,chars", mask: "lines" });
          gsap.from(name.chars, { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.022, delay: 0.3 });
          gsap.from(".cp-kick > *", { opacity: 0, y: 12, duration: 0.8, stagger: 0.06, delay: 0.7 });
          gsap.fromTo(".cp-media-pop", { opacity: 0 }, { opacity: 1, duration: 0.9, ease: "power2.out", delay: 0.45 });
          gsap.from(".cp-media-inner", { scale: 1.35, duration: 1.4, ease: "expo.out", delay: 0.45 });

          const media = scope.querySelector<HTMLElement>(".cp-media");
          if (!media) return () => name.revert();
          const small = ctx.conditions.phone ? 0.5 : 0.3;
          const edge = ctx.conditions.phone ? 20 : 24;
          // Start in the top right corner of the screen, measured from where the frame ends.
          const startX = () => {
            const r = media.offsetWidth;
            return window.innerWidth - edge - (window.innerWidth + r) / 2;
          };
          const startY = () => {
            const h = media.offsetHeight;
            return window.innerHeight * (ctx.conditions!.phone ? 0.13 : 0.14) - (window.innerHeight - h) / 2;
          };
          const grow = gsap.timeline({ scrollTrigger: { trigger: ".cp-hero", start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true } });
          grow
            .fromTo(media, { scale: small, x: startX, y: startY, transformOrigin: "100% 0%", borderRadius: "2.5rem" }, { scale: 1, x: 0, y: 0, borderRadius: "1.25rem", ease: "none" }, 0)
            .fromTo(".cp-hero-cloud", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, ease: "none", stagger: 0.08, duration: 0.5 }, 0.35);

          return () => name.revert();
        }
      );

      // Everything below the fold is set up after the page transition, one
      // section per idle moment, so opening the page stays smooth.
      const later: gsap.MatchMedia[] = [];
      const task = (query: string, setup: () => void | (() => void)) => () => {
        const m = gsap.matchMedia(scope);
        m.add(query, setup);
        later.push(m);
      };
      // Big poster lines rise out of a mask, line by line.
      // Elements are looked up inside this page: visited pages stay mounted
      // (hidden), so a document-wide lookup could catch another study's.
      const rise = (target: string | Element, trigger: string | Element, start = "top 78%") => {
        const els = typeof target === "string" ? scope.querySelectorAll(target) : [target];
        const at = typeof trigger === "string" ? scope.querySelector(trigger) : trigger;
        const split = SplitText.create(els, { type: "lines", mask: "lines" });
        gsap.from(split.lines, { yPercent: 110, duration: 1, ease: "power3.out", stagger: 0.08, scrollTrigger: { trigger: at, start } });
        return split;
      };

      const cancel = afterTransition([
        // 2. Dark band: headline, picture drift, idea blocks.
        task(motion, () => {
          const head = rise(".cp-headline", ".cp-intro");
          gsap.fromTo(".cp-intro-img", { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: ".cp-intro-fig", start: "top bottom", end: "bottom top", scrub: true } });
          gsap.utils.toArray<HTMLElement>(".cp-idea").forEach((el) =>
            gsap.from(el, { y: RISE.y, opacity: 0, duration: RISE.duration, ease: RISE.ease, scrollTrigger: { trigger: el, start: "top 85%" } })
          );
          gsap.from(".cp-meta > *", { opacity: 0, y: 16, duration: 0.8, stagger: 0.06, scrollTrigger: { trigger: ".cp-meta", start: "top 88%" } });
          return () => head.revert();
        }),
        // 3. Numbers: figures rise first, their labels follow, then count up.
        task(motion, () => {
          gsap.utils.toArray<HTMLElement>(".cp-stat").forEach((row) => {
            const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 85%" } });
            tl.from(row.querySelector(".cp-stat-line"), { scaleX: 0, transformOrigin: "left center", duration: 1, ease: "expo.inOut" }, 0)
              .from(row.querySelector(".cp-stat-num"), { yPercent: 123, duration: 0.65, ease: "power3.out" }, 0.1)
              .from(row.querySelectorAll(".cp-stat-label"), { yPercent: 176, duration: 0.45, ease: "power2.out", stagger: 0.06 }, 0.2);
            const el = row.querySelector<HTMLElement>("[data-count]");
            if (el) {
              const target = Number(el.dataset.count);
              const dec = Number(el.dataset.decimals);
              const grouped = el.dataset.grouped === "1";
              const o = { v: 0 };
              tl.to(o, { v: target, duration: 1.2, ease: "power3.out", onUpdate: () => (el.textContent = grouped ? Math.round(o.v).toLocaleString("en-US") : o.v.toFixed(dec)) }, 0.1);
            }
          });
        }),
        // 4. Chapters and the framed picture.
        task(motion, () => {
          const splits = gsap.utils.toArray<HTMLElement>(".cp-chapter").map((el) => {
            const s = rise(el.querySelector(".cp-chapter-title")!, el, "top 82%");
            gsap.from(el.querySelectorAll(".cp-chapter-fade"), { opacity: 0, y: RISE.y, duration: RISE.duration, ease: RISE.ease, stagger: 0.08, scrollTrigger: { trigger: el, start: "top 78%" } });
            gsap.from(el.querySelector(".cp-chapter-line"), { scaleX: 0, transformOrigin: "left center", duration: 1.1, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 88%" } });
            return s;
          });
          gsap.from(".cp-bleed-cloud", { opacity: 0, scale: 0.6, duration: 1.2, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: ".cp-bleed", start: "top 70%" } });
          gsap.fromTo(".cp-bleed-img", { yPercent: -4 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: ".cp-bleed", start: "top bottom", end: "bottom top", scrub: true } });
          return () => splits.forEach((s) => s.revert());
        }),
        // Self-updating pipeline: track draws in, steps rise, then a light
        // runs the loop while the section is on screen.
        task(motion, () => {
          if (!scope.querySelector(".cp-auto")) return;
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
        }),
        // 6. Next project: the name rises, the picture drifts slower than the page.
        task(motion, () => {
          const s = rise(".cp-next-name", ".cp-next", "top 70%");
          gsap.fromTo(".cp-next-img", { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: ".cp-next", start: "top bottom", end: "bottom top", scrub: true } });
          return () => s.revert();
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

  return (
    <div ref={root} className="bg-rc-paper text-rc-night">
      {/* 1. Colour hero: the picture grows out of its corner to a framed size, with clouds around it */}
      <header className="cp-hero relative h-[200svh] motion-reduce:h-auto" style={{ backgroundColor: study.accent.bg, color: study.accent.ink }}>
        <div className="sticky top-0 h-[100svh] overflow-clip motion-reduce:relative motion-reduce:h-auto motion-reduce:py-[16svh]">
          <CloudField className="cp-hero-cloud" spots={HERO_CLOUDS} />
          <div className="absolute inset-0 flex items-center justify-center px-5 motion-reduce:relative motion-reduce:inset-auto sm:px-6">
            <div aria-hidden={!heroImg} className="cp-media-pop relative">
              <div
                className="cp-media relative aspect-[16/10] w-[min(88vw,960px,112svh)] overflow-clip rounded-[1.25rem] shadow-[0_30px_60px_-30px_rgb(26_36_47/0.55)] will-change-transform"
                style={{ backgroundColor: STUDY_GROUND[study.slug] }}
              >
                <div className="cp-media-inner absolute inset-0">
                  {heroImg ? (
                    <Image src={heroImg.src} alt={heroImg.alt} fill priority quality={90} sizes="(min-width: 768px) 960px, 88vw" className="object-cover object-top" />
                  ) : (
                    <div className="@container absolute inset-0">
                      <StudyArt study={study} priority sizes="(min-width: 768px) 960px, 88vw" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* The first screen: the name sits over the colour and scrolls away as the picture grows */}
        <div className="cp-ink absolute inset-x-0 top-0 z-20 flex h-[100svh] flex-col px-5 pb-[6svh] pt-28 motion-reduce:relative motion-reduce:h-auto motion-reduce:pb-12 sm:px-6">
          <div className="cp-kick flex items-start justify-between gap-6">
            <Link
              href="/work"
              className="group inline-flex items-center gap-2 rounded-full bg-current/10 px-3.5 py-1.5 text-sm backdrop-blur-sm transition-colors hover:bg-current/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
            >
              <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" weight="bold" />
              All work
            </Link>
          </div>
          <div className="mt-auto">
            <p className={`cp-kick ${KICKER} flex flex-wrap gap-x-6 gap-y-1`}>
              <span>{study.category}</span>
              <span className="tabular-nums">{study.year}</span>
            </p>
            <h1 className="cp-name mt-4 max-w-[14ch] font-poster text-[clamp(3.6rem,12.2vw,15.5rem)] uppercase leading-[0.84] tracking-[-0.01em] [overflow-wrap:anywhere]">{heroName(study)}</h1>
          </div>
        </div>
      </header>

      {/* 2. Dark band: the project in one line, then the brief, idea and outcome */}
      <section className="cp-intro bg-rc-ink px-5 pb-32 pt-28 text-rc-paper sm:px-6 sm:pt-32">
        <p className={`${KICKER} text-rc-blue-300`}>{study.client}</p>
        <h2 className="cp-headline mt-6 max-w-[18ch] font-poster text-[clamp(2.75rem,6.6vw,8.5rem)] uppercase leading-[0.86] tracking-[-0.01em]">{headline}</h2>

        <div className="mt-20 grid grid-cols-1 gap-x-6 gap-y-14 md:mt-28 md:grid-cols-8">
          <figure className="cp-intro-fig relative aspect-[1.18] overflow-clip rounded-[1rem] md:col-span-3 md:self-start" style={{ backgroundColor: STUDY_GROUND[study.slug] }}>
            <div className="cp-intro-img absolute inset-x-0 -inset-y-[8%] will-change-transform">
              {introImg ? (
                <Image src={introImg.src} alt={introImg.alt} fill sizes="(min-width: 768px) 38vw, 100vw" className="object-cover object-top" />
              ) : (
                <div className="@container absolute inset-0">
                  <StudyArt study={study} sizes="40vw" />
                </div>
              )}
            </div>
          </figure>

          <div className="space-y-14 md:col-span-4 md:col-start-5">
            <p className="cp-idea max-w-[40ch] font-heading text-[clamp(1.4rem,1.9vw,1.9rem)] font-semibold leading-[1.25] tracking-[-0.02em] text-rc-almond">{study.summary}</p>
            {ideas.map((b) => (
              <div key={b.title} className="cp-idea">
                <h3 className="font-poster text-[clamp(1.9rem,2.4vw,3rem)] uppercase leading-[0.9]">{b.title}</h3>
                <p className={`mt-4 text-rc-blue-300 ${BODY}`}>{b.body}</p>
              </div>
            ))}
            {study.links.length > 0 && (
              <div className="cp-idea flex flex-wrap items-center gap-x-6 gap-y-3">
                {live && (
                  <a
                    href={live.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group rc-pressable inline-flex items-center gap-2 rounded-full bg-rc-almond py-1.5 pl-5 pr-1.5 text-sm font-medium text-rc-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue"
                  >
                    Visit the {live.label.toLowerCase()}
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rc-ink/10 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                      <ArrowUpRight className="h-4 w-4" weight="bold" />
                    </span>
                  </a>
                )}
                {study.links
                  .filter((l) => l !== live)
                  .map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm underline decoration-rc-paper/30 underline-offset-4 md:min-h-0 hover:decoration-rc-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue">
                      {l.label}
                    </a>
                  ))}
              </div>
            )}
          </div>
        </div>

        <dl className="cp-meta mt-24 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-rc-paper/15 pt-8 md:grid-cols-4">
          {meta.map((m) => (
            <div key={m.label}>
              <dt className={`${KICKER} text-rc-blue-300`}>{m.label}</dt>
              <dd className="mt-2 text-base leading-snug">{m.value}</dd>
            </div>
          ))}
          <div className="col-span-2 md:col-span-4">
            <dt className="sr-only">Tools</dt>
            <dd className="flex flex-wrap gap-1.5">
              {study.stack.map((t) => (
                <span key={t} className="rounded-full border border-rc-paper/20 px-3 py-1 text-sm text-rc-blue-300">
                  {t}
                </span>
              ))}
            </dd>
          </div>
        </dl>
      </section>

      {/* 3. The numbers, one per row */}
      {study.metrics.length > 0 && (
        <section aria-labelledby="cp-stats-title" className="bg-rc-ink px-5 pb-36 text-rc-paper sm:px-6">
          <h2 id="cp-stats-title" className={`${KICKER} mb-6 text-rc-blue-300`}>
            By the numbers
          </h2>
          <dl>
            {study.metrics.map((m) => {
              const p = parseMetric(m.value);
              return (
                <div key={m.label} className="cp-stat relative grid grid-cols-1 gap-x-6 gap-y-3 py-8 md:grid-cols-8 md:py-10">
                  <span aria-hidden="true" className="cp-stat-line absolute inset-x-0 top-0 h-px bg-rc-paper/15" />
                  <dt className="overflow-clip md:order-2 md:col-span-4 md:col-start-5 md:self-end">
                    <span className="cp-stat-label block font-poster text-[clamp(1.6rem,2.6vw,3.25rem)] uppercase leading-[0.95]">{m.label}</span>
                    {m.detail && <span className="cp-stat-label mt-2 block text-sm leading-snug text-rc-blue-300">{m.detail}</span>}
                  </dt>
                  <dd className="overflow-clip md:order-1 md:col-span-4">
                    <span className="cp-stat-num block font-poster text-[clamp(3.75rem,8.5vw,10.5rem)] leading-[0.85] tabular-nums text-rc-almond">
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
                    </span>
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
      )}


      {/* 4. How it came together */}
      <section aria-labelledby="cp-story-title" className="px-5 pb-28 pt-28 sm:px-6 sm:pt-32">
        <h2 id="cp-story-title" className={`${KICKER} mb-6 text-rc-blue-700`}>
          How it came together
        </h2>
        <ol>
          {study.sections.map((s, i) => (
            <li key={s.heading} className="cp-chapter relative grid grid-cols-1 gap-x-6 gap-y-6 py-12 md:grid-cols-8 md:py-16">
              <span aria-hidden="true" className="cp-chapter-line absolute inset-x-0 top-0 h-px bg-rc-night/15" />
              <div className="md:col-span-4">
                <p className={`cp-chapter-fade ${KICKER} tabular-nums text-rc-blue-700`}>{pad(i + 1)}</p>
                <h3 className="cp-chapter-title mt-4 max-w-[16ch] font-poster text-[clamp(2.25rem,4.4vw,5.5rem)] uppercase leading-[0.88]">{s.heading}</h3>
              </div>
              <p className={`cp-chapter-fade text-rc-deep md:col-span-4 md:col-start-5 md:pt-9 ${BODY}`}>{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* A framed picture on the project colour, shown no bigger than it stays sharp, with clouds around it */}
      {bleed && (
        <figure className="cp-bleed relative overflow-clip px-5 py-[14svh] sm:px-6" style={{ backgroundColor: study.accent.bg, color: study.accent.ink }}>
          <CloudField className="cp-bleed-cloud" spots={BLEED_CLOUDS} />
          <div
            className="cp-bleed-frame relative mx-auto overflow-clip rounded-[1.25rem] shadow-[0_30px_60px_-30px_rgb(26_36_47/0.55)]"
            style={{ width: `min(100%, ${Math.min(bleed.width, 960)}px)`, aspectRatio: `${bleed.width} / ${bleed.height}`, backgroundColor: STUDY_GROUND[study.slug] }}
          >
            <div className="cp-bleed-img absolute inset-x-0 -inset-y-[5%] will-change-transform">
              <Image src={bleed.src} alt={bleed.alt} fill quality={90} sizes="(min-width: 768px) 960px, 92vw" className="object-cover object-top" />
            </div>
          </div>
          {bleed.caption && <figcaption className={`${KICKER} relative mx-auto mt-6 max-w-[960px]`}>{bleed.caption}</figcaption>}
        </figure>
      )}


{/* 5b. A process that runs on its own */}
      {study.autopilot && (
        <section aria-labelledby="cp-auto-title" className="cp-auto bg-rc-night px-5 py-28 text-rc-paper sm:px-6">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-rc-paper/8 px-3.5 py-1 text-sm text-rc-almond">
              <span className="relative flex h-2 w-2">
                <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full opacity-75 motion-reduce:hidden" style={{ backgroundColor: study.accent.bg }} />
                <span className="relative h-2 w-2 rounded-full" style={{ backgroundColor: study.accent.bg }} />
              </span>
              Runs on its own
            </p>
            <h2 id="cp-auto-title" className="mt-6 max-w-[18ch] font-poster text-[clamp(2.5rem,5.5vw,6.5rem)] uppercase leading-[0.88]">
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

      {/* 7. Dark band: the work, interactively */}
      <div className="overflow-clip bg-rc-ink pb-28 text-rc-paper">
        {study.compares && (
          <section aria-labelledby="cp-compare-title" className="px-5 pt-28 sm:px-6">
            <h2 id="cp-compare-title" className="font-poster text-[clamp(2.25rem,4.4vw,5.5rem)] uppercase leading-[0.9]">
              {study.compares.title}
            </h2>
            <p className="mb-8 mt-3 max-w-2xl text-base leading-relaxed text-rc-blue-300">{study.compares.intro}</p>
            <CompareSlider items={study.compares.items} />
          </section>
        )}
        {study.screens && study.screens.length > 0 && <ScreensViewer screens={study.screens} site={siteOf(study)} />}
        {study.lab && <CaseLab lab={study.lab} />}

        <section className="grid grid-cols-1 gap-12 px-5 pt-28 sm:px-6 md:grid-cols-8">
          <div className="md:col-span-4">
            <h2 className="font-poster text-[clamp(1.75rem,2.4vw,3rem)] uppercase leading-[0.9]">Details worth noticing</h2>
            <ul className="mt-6 space-y-4">
              {study.visualHighlights.map((h) => (
                <li key={h} className="flex gap-3 text-base leading-relaxed text-rc-blue-300">
                  <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rc-foil" />
                  {h}
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-4">
            <h2 className="font-poster text-[clamp(1.75rem,2.4vw,3rem)] uppercase leading-[0.9]">Honest caveats</h2>
            <p className="mt-6 text-base leading-[1.75] text-rc-blue-300">{study.impactCaveat}</p>
          </div>
        </section>

        <section className="px-5 pt-20 sm:px-6">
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

            {/* 6. Next project */}
      <Link
        href={`/work/${next.slug}`}
        className="cp-next group relative flex md:min-h-[93svh] flex-col overflow-clip px-5 pb-10 pt-10 focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-current sm:px-6"
        style={{ backgroundColor: next.accent.bg, color: next.accent.ink }}
      >
        <div className={`${KICKER} flex items-start justify-between gap-6`}>
          <span>Next case study</span>
          <span className="text-right">{next.client}</span>
        </div>
        <div className="mt-auto grid grid-cols-1 items-end gap-x-6 gap-y-10 pt-16 md:grid-cols-8">
          <div className="md:col-span-4">
            <h2 className="cp-next-name font-poster text-[clamp(3.5rem,8.8vw,11rem)] uppercase leading-[0.8] tracking-[-0.01em]">{heroName(next)}</h2>
            <span className="mt-8 inline-flex items-center gap-2 text-sm font-medium">
              Read the case study
              <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.14,1,0.34,1)] group-hover:-translate-y-1 group-hover:translate-x-1" weight="bold" />
            </span>
          </div>
          <figure className="relative aspect-[16/10] overflow-clip rounded-[1rem] md:col-span-4" style={{ backgroundColor: STUDY_GROUND[next.slug] }}>
            <div className="cp-next-img absolute inset-x-0 -inset-y-[6%] will-change-transform">
              <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.14,1,0.34,1)] group-hover:scale-[1.04]">
                {next.cover ? (
                  <Image src={next.cover.src} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover object-top" />
                ) : (
                  <div className="@container absolute inset-0">
                    <StudyArt study={next} sizes="50vw" />
                  </div>
                )}
              </div>
            </div>
          </figure>
        </div>
      </Link>
    </div>
  );
}

type CloudSpot = { variant: 0 | 1 | 2; className: string; delay: number; depth: number };

/** Clouds that sit in the open colour around the hero picture. */
const HERO_CLOUDS: CloudSpot[] = [
  { variant: 0, className: "left-[-6%] top-[14%] w-[34vw] md:left-[-2%] md:top-[10%] md:w-[19vw]", delay: 0, depth: 0.6 },
  { variant: 2, className: "bottom-[8%] right-[-10%] w-[46vw] md:bottom-[6%] md:right-[-3%] md:w-[24vw]", delay: -2.2, depth: 1 },
  { variant: 1, className: "hidden md:block bottom-[12%] left-[4%] w-[12vw]", delay: -4.1, depth: 0.4 },
  { variant: 1, className: "hidden md:block right-[6%] top-[8%] w-[10vw]", delay: -1.3, depth: 0.5 },
];

/** Clouds around the framed picture lower down. */
const BLEED_CLOUDS: CloudSpot[] = [
  { variant: 2, className: "left-[-14%] top-[6%] w-[52vw] md:left-[-4%] md:top-[8%] md:w-[24vw]", delay: -1, depth: 0.7 },
  { variant: 0, className: "bottom-[4%] right-[-12%] w-[40vw] md:bottom-[6%] md:right-[-2%] md:w-[20vw]", delay: -3, depth: 1 },
  { variant: 1, className: "hidden md:block bottom-[10%] left-[6%] w-[11vw]", delay: -5, depth: 0.4 },
];

/** Flat swirl clouds drawn in the brand ink, bobbing slowly (still for reduced motion). */
function CloudField({ spots, className }: { spots: CloudSpot[]; className: string }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {spots.map((c, i) => (
        <div key={i} className={`${className} absolute ${c.className}`}>
          <div className="sc-bob" style={{ animationDelay: `${c.delay}s` }}>
            <SwirlCloud variant={c.variant} className="h-auto w-full drop-shadow-[0_10px_14px_rgba(31,42,54,0.14)]" />
          </div>
        </div>
      ))}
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
