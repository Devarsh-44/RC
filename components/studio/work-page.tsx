"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowDown } from "@phosphor-icons/react";
import { CASE_STUDIES, STUDIO_INFO, type CaseStudy } from "@/lib/studio-data";
import { StudyArt, STUDY_GROUND } from "@/components/studio/study-art";
import { CloudField, type CloudSpot } from "@/components/studio/cloud-field";
import { PillButton } from "@/components/studio/motion-primitives";
import { gsap, SplitText, useGSAP, RISE, STILL, titleMoment } from "@/lib/gsap";
import { afterTransition } from "@/lib/horizon";

const pad = (n: number) => String(n).padStart(2, "0");
const KICKER = "font-mono text-xs uppercase tracking-[0.18em]";
/** Name without any "(…)" aside. */
const nameOf = (s: CaseStudy) => s.shortTitle.replace(/\s*\(.*\)\s*$/, "");

/** Clouds in the hero's open space. */
const HERO_SPOTS: CloudSpot[] = [
  { variant: 0, className: "right-[-12%] top-[18%] w-[46vw] md:right-[4%] md:top-[14%] md:w-[20vw]", delay: -0.8, depth: 0.7 },
  { variant: 1, className: "hidden md:block right-[26%] top-[34%] w-[9vw]", delay: -3.2, depth: 0.4 },
];

/** Clouds around each project's picture, alternating sides. */
const BAND_SPOTS: CloudSpot[][] = [
  [
    { variant: 2, className: "left-[-16%] top-[22%] w-[48vw] md:left-[2%] md:top-[18%] md:w-[18vw]", delay: -1.2, depth: 0.8 },
    { variant: 1, className: "bottom-[30%] right-[-10%] w-[30vw] md:bottom-[30%] md:right-[5%] md:w-[11vw]", delay: -4, depth: 0.5 },
  ],
  [
    { variant: 0, className: "right-[-14%] top-[20%] w-[46vw] md:right-[2%] md:top-[16%] md:w-[18vw]", delay: -2.6, depth: 0.8 },
    { variant: 1, className: "bottom-[32%] left-[-8%] w-[28vw] md:bottom-[30%] md:left-[5%] md:w-[10vw]", delay: -0.4, depth: 0.5 },
  ],
];

/**
 * Case studies index, in the same poster style as the studies themselves.
 *  1. Dark hero: CASE STUDIES set huge, with a numbered list that jumps
 *     to each project.
 *  2. One colour band per project: its number, kind and year, its picture
 *     framed at a size that stays sharp with clouds around it, and its
 *     name huge at the bottom. The whole band opens the study.
 *  3. A note that more client work is under NDA, with a way to ask.
 */
export function WorkPage() {
  const root = useRef<HTMLDivElement>(null);

  // The page's one fast moment (brand book v1.1): its title rises once.
  useGSAP(() => titleMoment(root.current?.querySelectorAll(".wp-title") ?? []), { scope: root });

  useGSAP(
    () => {
      const scope = root.current!;
      const motion = STILL;

      const mm = gsap.matchMedia(scope);
      mm.add(motion, () => {
        const title = SplitText.create(scope.querySelectorAll(".wp-title"), { type: "lines,chars", mask: "lines" });
        gsap.from(title.chars, { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.025, delay: 0.3 });
        gsap.from(scope.querySelectorAll(".wp-kick > *"), { opacity: 0, y: 12, duration: 0.8, stagger: 0.06, delay: 0.6 });
        gsap.from(scope.querySelectorAll(".wp-row"), { opacity: 0, y: 18, duration: 0.8, ease: "power3.out", stagger: 0.05, delay: 0.8 });
        gsap.from(scope.querySelectorAll(".wp-hero-cloud"), { opacity: 0, scale: 0.6, duration: 1.4, ease: "expo.out", stagger: 0.12, delay: 0.7 });
        return () => title.revert();
      });

      const later: gsap.MatchMedia[] = [];
      const cancel = afterTransition([
        () => {
          const m = gsap.matchMedia(scope);
          m.add(motion, () => {
            const splits = gsap.utils.toArray<HTMLElement>(scope.querySelectorAll(".wp-band")).map((band) => {
              // The picture settles to full size as the band comes up; clouds drift in around it.
              gsap.fromTo(band.querySelector(".wp-frame"), { scale: 0.82 }, { scale: 1, ease: "none", scrollTrigger: { trigger: band, start: "top bottom", end: "top 25%", scrub: true } });
              gsap.fromTo(band.querySelector(".wp-img"), { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: band, start: "top bottom", end: "bottom top", scrub: true } });
              gsap.from(band.querySelectorAll(".wp-cloud"), { opacity: 0, scale: 0.6, duration: 1.2, ease: "expo.out", stagger: 0.12, scrollTrigger: { trigger: band, start: "top 55%" } });
              gsap.from(band.querySelectorAll(".wp-meta > *"), { opacity: 0, y: 12, duration: 0.8, stagger: 0.06, scrollTrigger: { trigger: band, start: "top 70%" } });
              const split = SplitText.create(band.querySelector(".wp-name"), { type: "lines", mask: "lines" });
              gsap.from(split.lines, { yPercent: 110, duration: 1, ease: "power3.out", stagger: 0.08, scrollTrigger: { trigger: band, start: "top 40%" } });
              return split;
            });
            gsap.from(scope.querySelectorAll(".wp-nda > *"), { opacity: 0, y: RISE.y, duration: RISE.duration, ease: RISE.ease, stagger: 0.08, scrollTrigger: { trigger: scope.querySelector(".wp-nda"), start: "top 80%" } });
            return () => splits.forEach((s) => s.revert());
          });
          later.push(m);
        },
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
      {/* 1. Dark hero */}
      <header className="relative overflow-clip bg-rc-ink px-5 pb-16 pt-32 text-rc-paper sm:px-6 sm:pt-40">
        <CloudField className="wp-hero-cloud" spots={HERO_SPOTS} />
        <div className="relative">
          <p className={`wp-kick ${KICKER} flex flex-wrap gap-x-6 gap-y-1 text-rc-blue-300`}>
            <span>Selected work</span>
            <span className="tabular-nums">{pad(CASE_STUDIES.length)} projects</span>
          </p>
          <h1 className="wp-title mt-5 max-w-[9ch] font-poster text-[clamp(4.5rem,15vw,17rem)] uppercase leading-[0.82] tracking-[-0.01em]">Case studies</h1>

          <nav aria-label="Projects" className="mt-20 md:mt-28">
            <ol className="border-t border-rc-paper/15">
              {CASE_STUDIES.map((s, i) => (
                <li key={s.slug} className="wp-row border-b border-rc-paper/15">
                  <a
                    href={`#${s.slug}`}
                    className="group grid grid-cols-[auto_1fr_auto] items-baseline gap-x-4 py-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue md:grid-cols-8 md:gap-x-6"
                  >
                    <span className={`${KICKER} tabular-nums text-rc-blue-300 md:col-span-1`}>{pad(i + 1)}</span>
                    <span className="font-poster text-[clamp(1.6rem,2.6vw,3rem)] uppercase leading-none transition-colors group-hover:text-rc-almond md:col-span-3">{nameOf(s)}</span>
                    <span className="hidden text-sm text-rc-blue-300 md:col-span-3 md:block">{s.category}</span>
                    <span className="flex items-center justify-end gap-3 text-sm tabular-nums text-rc-blue-300 md:col-span-1">
                      {s.year}
                      <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" weight="bold" />
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </header>

      {/* 2. One colour band per project */}
      <ol>
        {CASE_STUDIES.map((s, i) => {
          const cover = s.cover;
          const w = cover ? Math.min(cover.width, 880) : 880;
          return (
            <li key={s.slug} id={s.slug} className="wp-band scroll-mt-0">
              <Link
                href={`/work/${s.slug}`}
                className="group relative flex flex-col overflow-clip px-5 pb-10 pt-24 focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-current sm:px-6 md:min-h-[100svh]"
                style={{ backgroundColor: s.accent.bg, color: s.accent.ink }}
              >
                <CloudField className="wp-cloud" spots={BAND_SPOTS[i % BAND_SPOTS.length]} />

                <div className={`wp-meta ${KICKER} relative z-10 flex items-start justify-between gap-6`}>
                  <span className="tabular-nums">{pad(i + 1)}</span>
                  <span className="text-center">{s.category}</span>
                  <span className="tabular-nums">{s.year}</span>
                </div>

                <div className="relative mt-10 flex justify-center md:mt-8">
                  <div
                    className="wp-frame relative aspect-[16/10] overflow-clip rounded-[1.25rem] will-change-transform"
                    style={{ width: `min(100%, ${w}px, 92svh)`, backgroundColor: STUDY_GROUND[s.slug] }}
                  >
                    <div className="wp-img absolute inset-x-0 -inset-y-[5%] will-change-transform">
                      <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.14,1,0.34,1)] group-hover:scale-[1.04]">
                        {cover ? (
                          <Image src={cover.src} alt={cover.alt} fill quality={90} sizes="(min-width: 768px) 880px, 92vw" className="object-cover object-top" />
                        ) : (
                          <div className="@container absolute inset-0">
                            <StudyArt study={s} sizes="(min-width: 768px) 880px, 92vw" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="relative z-10 mt-auto grid grid-cols-1 items-end gap-x-6 gap-y-6 pt-12 md:grid-cols-8">
                  <h2 className="wp-name font-poster text-[clamp(3.25rem,8.6vw,10rem)] uppercase leading-[0.82] tracking-[-0.01em] [overflow-wrap:anywhere] md:col-span-6">{nameOf(s)}</h2>
                  <span className="inline-flex items-center gap-2 text-sm font-medium md:col-span-2 md:justify-self-end">
                    Read the case study
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.14,1,0.34,1)] group-hover:-translate-y-1 group-hover:translate-x-1" weight="bold" />
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ol>

      {/* 3. More under NDA */}
      <section className="wp-nda px-5 pb-28 pt-28 sm:px-6">
        <p className={`${KICKER} text-rc-blue-700`}>Not shown here</p>
        <h2 className="mt-5 max-w-[14ch] font-poster text-[clamp(2.75rem,6vw,7.5rem)] uppercase leading-[0.86]">More client work is under NDA</h2>
        <p className="mt-6 max-w-[52ch] text-[1.125rem] leading-[1.6] text-rc-deep">Ask for a short, private walkthrough of active commissions.</p>
        <div className="mt-8">
          <PillButton href={`mailto:${STUDIO_INFO.email}?subject=${encodeURIComponent("Request walkthrough of active Mantissa commissions")}`} variant="night" external>
            Ask for a walkthrough
          </PillButton>
        </div>
      </section>
    </div>
  );
}
