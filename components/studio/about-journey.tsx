"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "@phosphor-icons/react";
import { ABOUT, CASE_STUDIES, DESK_NOTES, STUDIO_INFO } from "@/lib/studio-data";
import { StudyArt, STUDY_GROUND } from "@/components/studio/study-art";
import { ClosingCard } from "@/components/studio/home-sections";
import { ThreeLapCircuit } from "@/components/studio/three-lap-circuit";
import { SwirlCloud } from "@/components/studio/swirl-cloud";
import { gsap, SplitText, useGSAP, RISE } from "@/lib/gsap";
import { flood } from "@/lib/flood";

/** Timeline panels: each one shows a real project from that moment. */
const PANEL_ART: Record<string, string | null> = {
  Degree: null,
  "2024": "wedding-rsvp",
  "2026": "ri360",
  "Jan 2027": "rcintel-brand-system",
};

const pad = (n: number) => String(n).padStart(2, "0");

export function AboutJourney() {
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 768px)" },
        (ctx) => {
          const { motion, wide } = ctx.conditions as { motion: boolean; wide: boolean };
          if (!motion) return;

          /* 1. Hero poster: the big words rise, the print drops in, the
             clouds puff out and then drift as you scroll and move. */
          const title = SplitText.create(".aj-title", { type: "lines", mask: "lines" });
          gsap.from(title.lines, { yPercent: 110, duration: 1.1, stagger: 0.08, ease: "expo.out", delay: 0.2 });
          /* The giant word is wiped on left to right, like a line being ruled */
          gsap.fromTo(".aj-giant-in", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.5, ease: "expo.inOut", delay: 0.1 });
          const name = SplitText.create(".aj-name", { type: "chars", mask: "chars" });
          gsap.from(name.chars, { yPercent: 105, duration: 1, stagger: 0.025, ease: "expo.out", delay: 0.55 });
          gsap.from(".aj-hero-fade", { opacity: 0, y: 16, duration: 0.9, stagger: 0.08, delay: 0.75 });
          /* The print settles in calmly, then the seal is stamped on it */
          gsap.from(".aj-print", { y: 70, rotate: 0, scale: 0.96, opacity: 0, duration: 1.5, ease: "power3.out", delay: 0.55 });
          gsap.from(".aj-seal", { scale: 1.6, rotate: -40, opacity: 0, duration: 0.7, ease: "back.out(1.6)", delay: 1.45 });
          /* Clouds drift in from their own side and keep floating */
          gsap.utils.toArray<HTMLElement>(".aj-hero .aj-cloud-in").forEach((el, i) => {
            const fromLeft = el.parentElement?.dataset.side === "left";
            gsap.from(el, { x: fromLeft ? -90 : 90, opacity: 0, duration: 1.8, ease: "power2.out", delay: 0.9 + i * 0.12 });
          });

          const heroScroll = { trigger: ".aj-hero", start: "top top", end: "bottom top", scrub: true };
          gsap.to(".aj-giant", { xPercent: -8, ease: "none", scrollTrigger: heroScroll });
          gsap.to(".aj-print", { yPercent: -10, rotate: 0, ease: "none", scrollTrigger: heroScroll });
          gsap.utils.toArray<HTMLElement>(".aj-hero .aj-cloud").forEach((el) => {
            const depth = Number(el.dataset.depth || 1);
            gsap.to(el, { y: -150 * depth, ease: "none", scrollTrigger: heroScroll });
          });

          /* Clouds on the desk section drift past the prints */
          gsap.utils.toArray<HTMLElement>(".aj-desk .aj-cloud").forEach((el) => {
            const depth = Number(el.dataset.depth || 1);
            gsap.fromTo(el, { y: 80 * depth, x: -40 * depth }, { y: -80 * depth, x: 40 * depth, ease: "none", scrollTrigger: { trigger: ".aj-desk", start: "top bottom", end: "bottom top", scrub: true } });
          });
          gsap.utils.toArray<HTMLElement>(".aj-desk .aj-cloud-in").forEach((el) =>
            gsap.from(el, { scale: 0, opacity: 0, duration: 1.1, ease: "back.out(1.7)", scrollTrigger: { trigger: el, start: "top 90%" } })
          );
          /* The two prints start stacked and fan apart */
          const desk = { trigger: ".aj-desk", start: "top 85%", end: "center 45%", scrub: 0.6 };
          gsap.fromTo(".aj-print-a", { xPercent: 22, yPercent: 10, rotate: 3 }, { xPercent: 0, yPercent: 0, rotate: -5, ease: "none", scrollTrigger: desk });
          gsap.fromTo(".aj-print-b", { xPercent: -22, yPercent: -10, rotate: -3 }, { xPercent: 0, yPercent: 0, rotate: 4, ease: "none", scrollTrigger: desk });

          /* Fine pointers: clouds lean toward the cursor, nearer ones more */
          let onMove: ((e: PointerEvent) => void) | null = null;
          if (window.matchMedia("(pointer: fine)").matches) {
            const movers = gsap.utils.toArray<HTMLElement>(".aj-hero .aj-cloud-in").map((el) => ({
              x: gsap.quickTo(el, "x", { duration: 1.4, ease: "power3.out" }),
              y: gsap.quickTo(el, "y", { duration: 1.4, ease: "power3.out" }),
              d: Number(el.parentElement?.dataset.depth || 1),
            }));
            onMove = (e: PointerEvent) => {
              const nx = e.clientX / window.innerWidth - 0.5;
              const ny = e.clientY / window.innerHeight - 0.5;
              movers.forEach((m) => {
                m.x(nx * 44 * m.d);
                m.y(ny * 26 * m.d);
              });
            };
            window.addEventListener("pointermove", onMove);
          }

          /* 3. Horizontal timeline (wide screens) */
          if (wide) {
            const track = root.current!.querySelector<HTMLElement>(".aj-track")!;
            const distance = () => track.scrollWidth - window.innerWidth;
            const move = gsap.to(track, {
              x: () => -distance(),
              ease: "none",
              scrollTrigger: {
                // Pin a margin-free wrapper, not the section itself: pinning the
                // section registered as a full-screen layout shift (CLS ~1).
                trigger: ".aj-pin",
                start: "top top",
                end: () => `+=${distance()}`,
                pin: ".aj-pin",
                scrub: 0.8,
                invalidateOnRefresh: true,
              },
            });
            gsap.utils.toArray<HTMLElement>(".aj-year").forEach((year) => {
              gsap.fromTo(
                year,
                { xPercent: 18 },
                {
                  xPercent: -18,
                  ease: "none",
                  scrollTrigger: { trigger: year, containerAnimation: move, start: "left right", end: "right left", scrub: true },
                }
              );
            });
          } else {
            gsap.utils.toArray<HTMLElement>(".aj-panel").forEach((p) =>
              gsap.from(p, { opacity: 0, y: RISE.y, duration: RISE.duration, ease: RISE.ease, scrollTrigger: { trigger: p, start: "top 85%" } })
            );
          }

          /* 4. Why: words brighten as you read */
          const why = SplitText.create(".aj-why", { type: "words" });
          gsap.fromTo(
            why.words,
            { opacity: 0.15 },
            {
              opacity: 1,
              stagger: 0.05,
              ease: "none",
              scrollTrigger: { trigger: ".aj-why", start: "top 75%", end: "bottom 40%", scrub: true },
            }
          );

          gsap.utils.toArray<HTMLElement>(".aj-rise").forEach((el) =>
            gsap.from(el, { opacity: 0, y: RISE.y, duration: RISE.duration, ease: RISE.ease, scrollTrigger: { trigger: el, start: "top 88%" } })
          );

          return () => {
            title.revert();
            name.revert();
            if (onMove) window.removeEventListener("pointermove", onMove);
            why.revert();
          };
        }
      );
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <div ref={root}>
      {/* 1. Hero: a flat poster in the brand colours. Small credits at the
          top, one giant word in brand blue, the desk photo pinned over it with
          the RCintel seal stamped on, cartoon clouds with turning curls
          around it, the name set big at the bottom. */}
      <section className="aj-hero relative flex min-h-[100svh] flex-col overflow-clip bg-rc-paper px-4 pb-12 pt-28 sm:px-6 lg:px-8">
        <div className="relative z-30 mx-auto flex w-full max-w-6xl items-start justify-between gap-6">
          <p className="aj-hero-fade font-mono text-[11px] uppercase leading-relaxed tracking-[0.14em] text-rc-deep sm:text-xs">
            {STUDIO_INFO.founderRole}
            <br />
            RCintel Design Studio
          </p>
          <h1 className="aj-title text-right font-heading text-[clamp(2rem,4.6vw,4.25rem)] font-semibold leading-[0.95] tracking-[-0.055em]">
            <span className="block text-rc-blue-700">From data</span>
            <span className="block text-rc-night">to design.</span>
          </h1>
        </div>

        <div className="relative mx-auto flex w-full max-w-6xl flex-1 items-center justify-center py-10 sm:py-6">
          <p
            aria-hidden="true"
            className="aj-giant font-poster pointer-events-none absolute left-1/2 top-[4%] -translate-x-1/2 select-none whitespace-nowrap text-[clamp(7rem,27vw,25rem)] uppercase leading-[0.8] text-rc-blue sm:top-1/2 sm:-translate-y-1/2"
          >
            <span className="aj-giant-in block">RCintel</span>
          </p>

          <Cloud variant={0} depth={0.6} side="left" className="left-[-2%] top-[4%] z-10 w-[clamp(130px,30vw,400px)]" delay={0} />
          <Cloud variant={1} depth={0.9} className="right-[2%] top-[0%] z-10 w-[clamp(90px,16vw,220px)]" delay={-2} />

          <figure className="aj-print relative z-20 mt-28 w-[min(86vw,560px)] -rotate-[3deg] sm:mt-0 sm:w-[min(60vw,560px)]">
            <span aria-hidden="true" className="absolute -top-3 left-1/2 z-10 h-7 w-24 -translate-x-1/2 rotate-[-3deg] bg-rc-almond/80 shadow-sm" />
            <div className="bg-rc-card p-2.5 pb-9 shadow-[0_40px_80px_-30px_rgba(31,42,54,0.65)] sm:p-3 sm:pb-11">
              <div className="relative aspect-[4/3] overflow-clip bg-rc-ink">
                <Image
                  src="/about/desk-sketch.jpg"
                  alt={`${STUDIO_INFO.founder} in a brown hoodie, sketching in a notebook at a desk`}
                  fill
                  priority
                  sizes="(min-width: 640px) 560px, 86vw"
                  className="object-cover"
                />
              </div>
              <Image
                src="/brand/rcintel-seal.svg"
                alt=""
                aria-hidden="true"
                width={220}
                height={220}
                unoptimized
                className="aj-seal pointer-events-none absolute -right-6 -top-9 z-10 h-24 w-24 -rotate-[8deg] drop-shadow-[0_8px_12px_rgba(31,42,54,0.25)] sm:h-28 sm:w-28"
              />
              <figcaption className="absolute bottom-2.5 left-3 font-mono text-[10px] uppercase tracking-[0.12em] text-rc-deep sm:bottom-3.5">
                Hi, I&apos;m {STUDIO_INFO.founder.split(" ")[0]}
              </figcaption>
            </div>
          </figure>

          <Cloud variant={2} depth={1.4} className="bottom-[2%] right-[-6%] z-30 w-[clamp(160px,36vw,460px)]" delay={-4} />
          <Cloud variant={1} depth={1.2} side="left" className="bottom-[-2%] left-[0%] z-30 hidden w-[clamp(90px,14vw,190px)] sm:block" delay={-1} />
        </div>

        <div className="relative z-30 mx-auto grid w-full max-w-6xl grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <p className="aj-name font-poster whitespace-nowrap text-[clamp(2.9rem,12.5vw,4.5rem)] uppercase leading-[0.85] lg:text-[clamp(4.5rem,7.6vw,7.75rem)] text-rc-night lg:col-span-8">
            Devarsh·Kotak
          </p>
          <div className="aj-hero-fade lg:col-span-4 lg:pb-3">
            <p className="font-mono text-[11px] uppercase leading-relaxed tracking-[0.12em] text-rc-deep">
              The story behind RCintel, told by its founder. {ABOUT.facts[0].value}.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-rc-night px-3.5 py-1 text-sm text-rc-paper">Scroll to read</p>
          </div>
        </div>
      </section>

      {/* 2. The story in three laps */}
      <ThreeLapCircuit />

      {/* 3. Timeline: horizontal on wide screens */}
      <div className="aj-pin">
      <section aria-labelledby="aj-timeline-title" className="aj-timeline relative overflow-clip bg-rc-paper py-24 md:flex md:h-[100svh] md:flex-col md:justify-center md:py-0">
        <h2 id="aj-timeline-title" className="mx-auto w-full max-w-6xl px-4 font-heading text-[clamp(2.5rem,6vw,5rem)] font-semibold leading-[0.95] tracking-[-0.055em] text-rc-night sm:px-6 lg:px-8">
          The road so far.
        </h2>
        <ol className="aj-track mt-12 flex flex-col gap-6 px-4 sm:px-6 md:w-max md:flex-row md:gap-8 md:pl-[max(2rem,calc((100vw-72rem)/2+2rem))] md:pr-[12vw]">
          {ABOUT.timeline.map((step, i) => {
            const slug = PANEL_ART[step.when];
            const study = slug ? CASE_STUDIES.find((c) => c.slug === slug) : undefined;
            const tone = study ? study.accent : { bg: "var(--rc-night)", ink: "var(--rc-paper)" };
            return (
              <li
                key={step.when}
                className="aj-panel grid shrink-0 grid-cols-1 gap-6 overflow-clip rounded-[1.75rem] p-6 shadow-[0_30px_60px_-35px_rgba(31,42,54,0.55)] sm:p-8 md:h-[min(62vh,560px)] md:w-[min(78vw,880px)] md:grid-cols-2 md:items-center"
                style={{ backgroundColor: tone.bg, color: tone.ink, rotate: `${i % 2 ? 1.2 : -1.2}deg` }}
              >
                <div className="flex h-full flex-col justify-between gap-8">
                  <span className="text-sm tabular-nums opacity-70">{pad(i + 1)}</span>
                  <div>
                    <p className="aj-year font-heading text-[clamp(3.5rem,8vw,7rem)] font-semibold leading-none tracking-[-0.05em]">
                      {step.when}
                    </p>
                    <p className="mt-5 max-w-sm text-lg leading-relaxed opacity-85">{step.what}</p>
                  </div>
                </div>
                {study ? (
                  <Link
                    href={`/work/${study.slug}`}
                    data-flood
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      flood(study.accent.bg, e.clientX, e.clientY, () => router.push(`/work/${study.slug}`));
                    }}
                    className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
                    aria-label={`${study.shortTitle} case study`}
                  >
                    <div
                      className="@container relative aspect-[3/2] w-full overflow-clip rounded-[1rem] shadow-[0_20px_40px_-20px_rgba(0,0,0,0.5)]"
                      style={{ backgroundColor: STUDY_GROUND[study.slug] }}
                    >
                      <div className="rc-tile-art absolute inset-0">
                        <StudyArt study={study} />
                      </div>
                    </div>
                    <p className="mt-3 inline-flex items-center gap-1.5 text-sm opacity-80 group-hover:opacity-100">
                      {study.shortTitle}
                      <ArrowUpRight className="rc-arrow h-3.5 w-3.5" weight="bold" />
                    </p>
                  </Link>
                ) : (
                  <div aria-hidden="true" className="rc-grid-dark relative aspect-[3/2] w-full overflow-clip rounded-[1rem] bg-rc-ink">
                    <div className="absolute inset-0 flex items-center justify-center font-mono text-[clamp(1rem,2.4vw,1.75rem)] text-rc-blue-300">
                      <span>
                        model.fit(<span className="text-rc-foil">data</span>)
                      </span>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </section>
      </div>

      {/* 3b. The process: two of his own prints on the desk, fanning apart as
          you scroll, with clouds drifting past. */}
      <section aria-labelledby="aj-process-title" className="aj-desk relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 overflow-x-clip px-4 pt-24 sm:px-6 sm:pt-32 lg:grid-cols-12 lg:gap-16 lg:overflow-visible lg:px-8">
        <div className="relative z-10 lg:col-span-5">
          <h2 id="aj-process-title" className="w-fit rounded-full bg-rc-almond px-3.5 py-1 text-sm text-rc-night">
            The process
          </h2>
          <p className="aj-rise mt-8 font-heading text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.05em] text-rc-night">
            Every project starts as a sketch.
          </p>
          <p className="aj-rise mt-6 max-w-md text-lg leading-relaxed text-rc-deep">
            The same hands draw it and build it, so the idea you sign off on is the one that goes live.
          </p>
        </div>
        <div className="relative min-h-[420px] sm:min-h-[560px] lg:col-span-7">
          <Cloud variant={1} depth={0.8} className="right-[2%] top-[-6%] z-0 w-[clamp(90px,18vw,210px)]" delay={-3} />
          <figure className="aj-print-a absolute left-[2%] top-0 z-10 w-[52%] -rotate-[5deg]">
            <span aria-hidden="true" className="absolute -top-3 left-1/2 z-10 h-6 w-20 -translate-x-1/2 rotate-[4deg] bg-rc-blue/70" />
            <div className="bg-rc-card p-2 pb-8 shadow-[0_30px_60px_-28px_rgba(31,42,54,0.6)] sm:p-2.5 sm:pb-10">
              <div className="relative aspect-[3/4] overflow-clip bg-rc-ink">
                <Image src="/about/poster-devarsh.jpg" alt={`A poster with ${STUDIO_INFO.founder}'s name set large behind a portrait`} fill sizes="(min-width: 1024px) 320px, 50vw" className="object-cover" />
              </div>
              <figcaption className="absolute bottom-2 left-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-rc-deep sm:bottom-3">Poster</figcaption>
            </div>
          </figure>
          <figure className="aj-print-b absolute bottom-[6%] right-0 z-20 w-[66%] rotate-[4deg]">
            <span aria-hidden="true" className="absolute -top-3 left-8 z-10 h-6 w-20 rotate-[-6deg] bg-rc-almond/80" />
            <div className="bg-rc-card p-2 pb-8 shadow-[0_30px_60px_-28px_rgba(31,42,54,0.6)] sm:p-2.5 sm:pb-10">
              <div className="relative aspect-[16/9] overflow-clip bg-rc-ink">
                <Image src="/about/portfolio-cover.jpg" alt={`Portfolio cover with a portrait of ${STUDIO_INFO.founder} behind the word Portfolio`} fill sizes="(min-width: 1024px) 420px, 64vw" className="object-cover" />
              </div>
              <figcaption className="absolute bottom-2 left-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-rc-deep sm:bottom-3">Portfolio cover</figcaption>
            </div>
          </figure>
          <Cloud variant={2} depth={1.3} className="bottom-[-8%] left-[-6%] z-30 w-[clamp(150px,34vw,400px)]" delay={-5} />
        </div>
      </section>

      {/* 4. Why RCintel */}
      <section aria-labelledby="aj-why-title" className="mx-auto max-w-6xl px-4 py-28 sm:px-6 sm:py-40 lg:px-8">
        <h2 id="aj-why-title" className="w-fit rounded-full bg-rc-blue px-3.5 py-1 text-sm text-rc-night">
          Why RCintel
        </h2>
        <p className="aj-why mt-8 max-w-5xl font-heading text-[clamp(2rem,4.6vw,4rem)] font-semibold leading-[1.08] tracking-[-0.045em] text-rc-night">
          {ABOUT.whyStudio}
        </p>

        <dl className="aj-rise mt-20 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {ABOUT.facts.map((f, i) => (
            <div
              key={f.label}
              className={["flex min-h-44 flex-col justify-between rounded-[1.5rem] p-7", i === 0 ? "bg-rc-night text-rc-paper" : i === 1 ? "bg-rc-blue text-rc-night" : "bg-rc-almond text-rc-night"].join(" ")}
            >
              <dt className="text-sm opacity-70">{f.label}</dt>
              <dd className="mt-6 font-heading text-2xl font-semibold leading-tight tracking-[-0.03em]">{f.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-20 grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-8">
          {DESK_NOTES.map((note) => (
            <div key={note.title} className="aj-rise border-t border-rc-night/15 pt-5">
              <h3 className="font-heading text-lg font-semibold text-rc-night">{note.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-rc-deep">{note.body}</p>
            </div>
          ))}
        </div>

      </section>

      <ClosingCard />
    </div>
  );
}

/** One cloud: the outer box takes scroll movement, the inner one the entrance
    and pointer lean, the drawing itself bobs on a CSS loop. */
function Cloud({ variant, depth, className, delay, side = "right" }: { variant: 0 | 1 | 2; depth: number; className: string; delay: number; side?: "left" | "right" }) {
  return (
    <div aria-hidden="true" data-depth={depth} data-side={side} className={`aj-cloud pointer-events-none absolute ${className}`}>
      <div className="aj-cloud-in">
        <div className="sc-bob" style={{ animationDelay: `${delay}s` }}>
          <SwirlCloud variant={variant} className="h-auto w-full drop-shadow-[0_10px_14px_rgba(31,42,54,0.12)]" />
        </div>
      </div>
    </div>
  );
}
