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
  "Dec 2026": "rcintel-brand-system",
  "Jan 2027": null,
};

const pad = (n: number) => String(n).padStart(2, "0");

/** One brand colour per stop on the road, like a run of pasted posters. */
const STOP_TONES = [
  { bg: "var(--rc-blue)", ink: "var(--rc-night)" },
  { bg: "var(--rc-almond)", ink: "var(--rc-night)" },
  { bg: "var(--rc-night)", ink: "var(--rc-paper)" },
  { bg: "var(--rc-foil)", ink: "var(--rc-night)" },
];

export function AboutJourney() {
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 768px)" },
        (ctx) => {
          const { motion } = ctx.conditions as { motion: boolean };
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

          /* 3. The road so far: each stop is a poster pasted on the wall.
             The band is wiped on from alternate sides, its sticker slaps on
             after it, and the giant label slides as you scroll past. */
          gsap.utils.toArray<HTMLElement>(".aj-stop").forEach((band, i) => {
            const fromRight = i % 2 === 1;
            const reveal = gsap.timeline({ scrollTrigger: { trigger: band, start: "top 82%" } });
            reveal
              .fromTo(band, { clipPath: fromRight ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0%)", duration: 1.1, ease: "expo.inOut" })
              .from(band.querySelectorAll(".aj-stop-fade"), { opacity: 0, y: 18, duration: 0.6, stagger: 0.08, ease: "power3.out" }, 0.55)
              .from(band.querySelector(".aj-sticker"), { scale: 0.55, rotate: fromRight ? 24 : -24, opacity: 0, duration: 0.7, ease: "back.out(1.7)" }, 0.7);
            gsap.fromTo(
              band.querySelector(".aj-stop-word"),
              { xPercent: fromRight ? -6 : 6 },
              { xPercent: fromRight ? 6 : -6, ease: "none", scrollTrigger: { trigger: band, start: "top bottom", end: "bottom top", scrub: true } }
            );
          });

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
          the Mantissa badge stamped on, cartoon clouds with turning curls
          around it, the name set big at the bottom. */}
      <section className="aj-hero relative flex min-h-[100svh] flex-col overflow-clip bg-rc-paper px-4 pb-12 pt-28 sm:px-6 lg:px-8">
        <div className="relative z-30 mx-auto flex w-full max-w-6xl items-start justify-between gap-6">
          <p className="aj-hero-fade font-mono text-[11px] uppercase leading-relaxed tracking-[0.14em] text-rc-deep sm:text-xs">
            {STUDIO_INFO.founderRole}
            <br />
            {STUDIO_INFO.name}
          </p>
          <h1 className="aj-title text-right font-heading text-[clamp(2rem,4.6vw,4.25rem)] font-semibold leading-[0.95] tracking-[-0.055em]">
            <span className="block text-rc-blue-700">From data</span>
            <span className="block text-rc-night">to design.</span>
          </h1>
        </div>

        <div className="relative mx-auto flex w-full max-w-6xl flex-1 items-center justify-center py-10 sm:py-6">
          <p
            aria-hidden="true"
            className="aj-giant font-poster pointer-events-none absolute left-1/2 top-[4%] -translate-x-1/2 select-none whitespace-nowrap text-[clamp(5rem,19vw,18rem)] uppercase leading-[0.8] text-rc-blue sm:top-1/2 sm:-translate-y-1/2"
          >
            <span className="aj-giant-in block">Mantissa</span>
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
                src="/mantissa/mantissa-badge-dark.svg"
                alt=""
                aria-hidden="true"
                width={220}
                height={220}
                unoptimized
                className="aj-seal pointer-events-none absolute -right-6 -top-9 z-10 h-24 w-24 -rotate-[8deg] rounded-[22%] drop-shadow-[0_8px_12px_rgba(13,14,16,0.25)] sm:h-28 sm:w-28"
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
              The story behind Mantissa, told by its founder. {ABOUT.facts[0].value}.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-rc-night px-3.5 py-1 text-sm text-rc-paper">Scroll to read</p>
          </div>
        </div>
      </section>

      {/* 2. The story in three laps */}
      <ThreeLapCircuit />

      {/* 3. The road so far: four stops pasted up like flat posters, one
          brand colour each. A giant label bleeds off the band, the milestone
          sits beside it, and the real project from that moment is slapped on
          as a taped sticker. A dashed road runs down through the stops. */}
      <section aria-labelledby="aj-timeline-title" className="aj-timeline relative overflow-x-clip bg-rc-paper py-20 sm:py-28">
        <div className="mx-auto flex max-w-6xl items-end justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <h2 id="aj-timeline-title" className="font-poster text-[clamp(3.5rem,9vw,8rem)] uppercase leading-[0.85] text-rc-night">
            The road
            <br />
            so far<span className="text-rc-blue">.</span>
          </h2>
          <p className="aj-rise hidden max-w-[16rem] pb-3 font-mono text-xs uppercase leading-relaxed tracking-[0.12em] text-rc-night/60 sm:block">
            Four stops, from a CS degree to a studio of my own.
          </p>
        </div>

        <ol className="relative mt-12 flex flex-col gap-5 sm:mt-16 sm:gap-6">
          {/* The road: a dashed line that shows in the gaps between the stops */}
          <span aria-hidden="true" className="absolute inset-y-0 left-[2.75rem] border-l-[3px] border-dashed border-rc-night/30 sm:left-[4.25rem] lg:left-[max(4.75rem,calc((100vw-72rem)/2+3.75rem))]" />
          {ABOUT.timeline.map((step, i) => {
            const slug = PANEL_ART[step.when];
            const study = slug ? CASE_STUDIES.find((c) => c.slug === slug) : undefined;
            const tone = STOP_TONES[i % STOP_TONES.length];
            const flip = i % 2 === 1;
            return (
              <li
                key={step.when}
                className="aj-stop relative mx-2 overflow-clip rounded-[1.75rem] sm:mx-4"
                style={{ backgroundColor: tone.bg, color: tone.ink, rotate: `${flip ? 0.8 : -0.8}deg` }}
              >
                <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 px-4 py-8 sm:px-6 sm:py-10 md:grid-cols-12 lg:px-8">
                  {/* Stop marker on the road + label */}
                  <div className="relative z-20 md:col-span-7">
                    <div className="aj-stop-fade flex items-center gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full font-mono text-xs font-bold tabular-nums ring-[3px] sm:h-14 sm:w-14 sm:text-sm" style={{ backgroundColor: tone.ink, color: tone.bg, boxShadow: `0 0 0 6px ${tone.bg}` }}>
                        {pad(i + 1)}
                      </span>
                      <span className="font-mono text-xs uppercase tracking-[0.16em] opacity-70">Stop {i + 1} of {ABOUT.timeline.length}</span>
                    </div>
                    <p className={`aj-stop-word mt-3 whitespace-nowrap pl-12 font-poster uppercase leading-[0.82] sm:pl-[4.5rem] ${step.when.length > 5 ? "text-[clamp(3.25rem,9.5vw,8.5rem)]" : "text-[clamp(4.5rem,15vw,12.5rem)]"}`}>
                      {step.when}
                    </p>
                    <p className="aj-stop-fade mt-4 max-w-md pl-12 text-lg leading-relaxed opacity-85 sm:pl-[4.5rem]">{step.what}</p>
                  </div>

                  {/* The sticker: the real project from that moment */}
                  <div className="relative z-20 flex pl-12 sm:pl-[4.5rem] md:col-span-5 md:justify-end md:pl-0">
                    {study ? (
                      <Link
                        href={`/work/${study.slug}`}
                        data-flood
                        onClick={(e) => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                          e.preventDefault();
                          flood(study.accent.bg, e.clientX, e.clientY, () => router.push(`/work/${study.slug}`));
                        }}
                        className="aj-sticker group relative block w-[min(100%,340px)] rounded-[0.9rem] bg-rc-card p-2.5 pb-3 text-rc-night shadow-[0_24px_40px_-22px_rgba(31,42,54,0.6)] transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
                        style={{ rotate: `${flip ? -4 : 3}deg` }}
                        aria-label={`${study.shortTitle} case study`}
                      >
                        <span aria-hidden="true" className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-3 bg-rc-almond/80 shadow-sm" />
                        <div className="@container relative aspect-[3/2] w-full overflow-clip rounded-[0.6rem]" style={{ backgroundColor: STUDY_GROUND[study.slug] }}>
                          <div className="rc-tile-art absolute inset-0">
                            <StudyArt study={study} />
                          </div>
                        </div>
                        <p className="mt-2.5 flex items-center justify-between gap-2 px-1 font-mono text-[0.7rem] uppercase tracking-[0.12em]">
                          {study.shortTitle}
                          <ArrowUpRight className="rc-arrow h-3.5 w-3.5 shrink-0" weight="bold" />
                        </p>
                      </Link>
                    ) : (
                      <div aria-hidden="true" className="aj-sticker relative w-[min(100%,340px)] rounded-[0.9rem] bg-rc-card p-2.5 pb-3 shadow-[0_24px_40px_-22px_rgba(31,42,54,0.6)]" style={{ rotate: `${flip ? -4 : 3}deg` }}>
                        <span className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-2 bg-rc-almond/80 shadow-sm" />
                        <div className="rc-grid-dark relative grid aspect-[3/2] w-full place-items-center overflow-clip rounded-[0.6rem] bg-rc-ink font-mono text-[clamp(1rem,2.2vw,1.5rem)] text-rc-blue-300">
                          <span>
                            model.fit(<span className="text-rc-foil">data</span>)
                          </span>
                        </div>
                        <p className="mt-2.5 px-1 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-rc-night">Where it started</p>
                      </div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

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

      {/* 4. Why Mantissa */}
      <section aria-labelledby="aj-why-title" className="mx-auto max-w-6xl px-4 py-28 sm:px-6 sm:py-40 lg:px-8">
        <h2 id="aj-why-title" className="w-fit rounded-full bg-rc-blue px-3.5 py-1 text-sm text-rc-night">
          Why Mantissa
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
