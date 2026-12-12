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

          /* 1. Hero: characters rise, plate unmasks */
          const title = SplitText.create(".aj-title", { type: "chars,words", mask: "words" });
          gsap.from(title.chars, { yPercent: 115, duration: 1.1, stagger: 0.025, ease: "expo.out", delay: 0.1 });
          gsap.from(".aj-hero-fade", { opacity: 0, y: 20, duration: 1, stagger: 0.08, delay: 0.5 });
          gsap.fromTo(
            ".aj-plate",
            { clipPath: "inset(100% 0% 0% 0% round 1.75rem)" },
            { clipPath: "inset(0% 0% 0% 0% round 1.75rem)", duration: 1.6, ease: "power4.inOut", delay: 0.2, clearProps: "clipPath" }
          );
          gsap.from(".aj-plate-img", { scale: 1.15, duration: 2.2, ease: "expo.out", delay: 0.2 });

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

          /* 3b. The process photo opens with a slanted wipe: its top edge
             rises from the right first, then flattens, while the photo
             settles from a slight zoom. */
          const wipes = gsap.utils.toArray<HTMLElement>(".aj-wipe");
          wipes.forEach((el) => {
            const edge = { a: 100, b: 100, c: 100, d: 100 };
            const draw = () => {
              el.style.clipPath = `polygon(0% ${edge.a}%, 30% ${edge.b}%, 70% ${edge.c}%, 100% ${edge.d}%, 100% 100%, 0% 100%)`;
            };
            draw();
            gsap
              .timeline({
                defaults: { ease: "none", duration: 0.7 },
                onUpdate: draw,
                scrollTrigger: { trigger: el, start: "top 90%", end: "top 30%", scrub: 0.6 },
              })
              .to(edge, { d: 0 }, 0)
              .to(edge, { c: 0 }, 0.1)
              .to(edge, { b: 0 }, 0.2)
              .to(edge, { a: 0 }, 0.3);
            const img = el.querySelector(".aj-wipe-img");
            if (img) {
              gsap.fromTo(img, { scale: 1.18 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
            }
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
            why.revert();
            wipes.forEach((el) => (el.style.clipPath = ""));
          };
        }
      );
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <div ref={root}>
      {/* 1. Hero */}
      <section className="mx-auto grid min-h-[100svh] max-w-6xl grid-cols-1 items-center gap-12 px-4 pb-16 pt-32 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-7">
          <h1 className="aj-title font-heading text-[clamp(3.25rem,9vw,8rem)] font-semibold leading-[0.92] tracking-[-0.06em] text-rc-night">
            From data to design.
          </h1>
          <p className="aj-hero-fade mt-8 max-w-md text-lg leading-relaxed text-rc-deep">
            The story behind RCintel, told by its founder, {STUDIO_INFO.founder}.
          </p>
          <p className="aj-hero-fade mt-10 inline-flex items-center gap-2 rounded-full bg-rc-almond/70 px-3.5 py-1 text-sm text-rc-night">Scroll to read</p>
        </div>
        <figure className="lg:col-span-5">
          {/* Founder card, tilted */}
          <div className="aj-plate relative mx-auto aspect-[4/5] max-w-sm -rotate-3 overflow-clip rounded-[1.75rem] bg-rc-blue p-8 text-rc-night shadow-[0_40px_80px_-35px_rgba(31,42,54,0.6)] lg:max-w-none">
            <div className="flex h-full flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="rounded-full bg-rc-night/10 px-3 py-1 text-sm">{STUDIO_INFO.founderRole}</span>
                <span className="text-sm tabular-nums opacity-70">RCintel</span>
              </div>
              <div className="mx-auto aspect-square w-[66%] rounded-full bg-rc-paper p-[3.5%] shadow-[0_20px_50px_-20px_rgba(31,42,54,0.6)]">
                <div className="relative h-full w-full overflow-clip rounded-full bg-rc-ink">
                  <Image
                    src="/about/devarsh-face.jpg"
                    alt={`${STUDIO_INFO.founder}, with a comic-style frame drawn over one eye`}
                    fill
                    priority
                    sizes="(min-width: 1024px) 300px, 240px"
                    className="aj-plate-img object-cover"
                  />
                </div>
              </div>
              <div>
                <p className="font-heading text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-none tracking-[-0.05em]">Hi, I&apos;m {STUDIO_INFO.founder.split(" ")[0]}.</p>
                <p className="mt-2 text-sm opacity-80">{ABOUT.facts[0].value}</p>
              </div>
            </div>
          </div>
        </figure>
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

      {/* 3b. The process */}
      <section aria-labelledby="aj-process-title" className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 pt-24 sm:px-6 sm:pt-32 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className="lg:col-span-6">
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
        <figure className="lg:col-span-6">
          <div className="aj-wipe relative mx-auto aspect-[16/9] overflow-clip rounded-[1.75rem] bg-rc-ink shadow-[0_40px_80px_-35px_rgba(31,42,54,0.6)]">
            <Image
              src="/about/the-process-sketch.jpg"
              alt="Hand-drawn smoke and the words The process, sketched over a photo of a hoodie"
              fill
              sizes="(min-width: 1024px) 560px, 92vw"
              className="aj-wipe-img object-cover"
            />
          </div>
        </figure>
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
