"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react";
import { CASE_STUDIES, type CaseStudy } from "@/lib/studio-data";
import { StudyArt, STUDY_GROUND } from "@/components/studio/study-art";
import { CloudField, type CloudSpot } from "@/components/studio/cloud-field";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { afterTransition } from "@/lib/horizon";

const pad = (n: number) => String(n).padStart(2, "0");
const KICKER = "font-mono text-xs uppercase tracking-[0.18em]";
const nameOf = (s: CaseStudy) => s.shortTitle.replace(/\s*\(.*\)\s*$/, "");

/** Clouds around each project's picture, alternating sides (same as /work). */
const BAND_SPOTS: CloudSpot[][] = [
  [
    { variant: 2, className: "left-[-16%] top-[22%] w-[44vw] md:left-[2%] md:top-[18%] md:w-[16vw]", delay: -1.2, depth: 0.8 },
    { variant: 1, className: "bottom-[30%] right-[-10%] w-[28vw] md:bottom-[30%] md:right-[5%] md:w-[10vw]", delay: -4, depth: 0.5 },
  ],
  [
    { variant: 0, className: "right-[-14%] top-[20%] w-[42vw] md:right-[2%] md:top-[16%] md:w-[16vw]", delay: -2.6, depth: 0.8 },
    { variant: 1, className: "bottom-[32%] left-[-8%] w-[26vw] md:bottom-[30%] md:left-[5%] md:w-[9vw]", delay: -0.4, depth: 0.5 },
  ],
];

/**
 * Home "Selected work", in the same poster style as /work.
 *  1. A big SELECTED WORK title with a numbered index of the projects.
 *  2. One colour band per project. On laptops each band holds still for a
 *     moment, then the next slides up over it:
 *     number, kind and year, the picture settling to full size with clouds
 *     around it, and the name set huge at the bottom. The band opens the study.
 *  3. A way through to every case study.
 */
export function HomeWork() {
  const root = useRef<HTMLElement>(null);

  // A band taller than the screen sticks once its bottom edge is in view, so
  // the project name at the bottom is always seen before the next band covers it.
  useEffect(() => {
    const bands = Array.from(root.current!.querySelectorAll<HTMLElement>(".hw-band"));
    const fit = () => bands.forEach((b) => (b.style.top = `${Math.min(0, window.innerHeight - b.offsetHeight)}px`));
    fit();
    const ro = new ResizeObserver(fit);
    bands.forEach((b) => ro.observe(b));
    window.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);

  useGSAP(
    () => {
      const scope = root.current!;
      const later: gsap.MatchMedia[] = [];
      const cancel = afterTransition([
        () => {
          const m = gsap.matchMedia(scope);
          m.add("(prefers-reduced-motion: no-preference)", () => {
            const st = { trigger: scope.querySelector(".hw-head"), start: "top 80%" };
            const title = SplitText.create(scope.querySelector(".hw-title"), { type: "lines,chars", mask: "lines" });
            gsap.from(title.chars, { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.025, scrollTrigger: st });
            gsap.from(scope.querySelectorAll(".hw-kick > *"), { opacity: 0, y: 12, duration: 0.8, stagger: 0.06, scrollTrigger: st });
            gsap.from(scope.querySelectorAll(".hw-row"), { opacity: 0, y: 18, duration: 0.8, ease: "power3.out", stagger: 0.05, scrollTrigger: { trigger: scope.querySelector(".hw-index"), start: "top 85%" } });

            const splits = gsap.utils.toArray<HTMLElement>(scope.querySelectorAll(".hw-band")).map((band) => {
              gsap.fromTo(band.querySelector(".hw-frame"), { scale: 0.82 }, { scale: 1, ease: "none", scrollTrigger: { trigger: band, start: "top bottom", end: "top 20%", scrub: true } });
              gsap.fromTo(band.querySelector(".hw-img"), { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: band, start: "top bottom", end: "bottom top", scrub: true } });
              gsap.from(band.querySelectorAll(".hw-cloud"), { opacity: 0, scale: 0.6, duration: 1.2, ease: "expo.out", stagger: 0.12, scrollTrigger: { trigger: band, start: "top 55%" } });
              gsap.from(band.querySelectorAll(".hw-meta > *"), { opacity: 0, y: 12, duration: 0.8, stagger: 0.06, scrollTrigger: { trigger: band, start: "top 70%" } });
              const split = SplitText.create(band.querySelector(".hw-name"), { type: "lines", mask: "lines" });
              gsap.from(split.lines, { yPercent: 110, duration: 1, ease: "power3.out", stagger: 0.08, scrollTrigger: { trigger: band, start: "top 40%" } });
              return split;
            });
            return () => {
              title.revert();
              splits.forEach((s) => s.revert());
            };
          });
          later.push(m);
        },
      ]);
      return () => {
        cancel();
        later.forEach((m) => m.revert());
      };
    },
    { scope: root }
  );

  return (
    <section ref={root} aria-labelledby="hw-title" className="pt-24 sm:pt-32">
      {/* 1. Title and index */}
      <div className="hw-head px-5 sm:px-6">
        <p className={`hw-kick ${KICKER} flex flex-wrap gap-x-6 gap-y-1 text-rc-blue-700`}>
          <span>Selected work</span>
          <span className="tabular-nums">{pad(CASE_STUDIES.length)} projects</span>
        </p>
        <h2 id="hw-title" className="hw-title mt-5 max-w-[9ch] font-poster text-[clamp(4rem,13vw,14rem)] uppercase leading-[0.82] tracking-[-0.01em]">
          Selected work
        </h2>

        <nav aria-label="Projects" className="hw-index mt-14 md:mt-20">
          <ol className="border-t border-rc-night/15">
            {CASE_STUDIES.map((s, i) => (
              <li key={s.slug} className="hw-row border-b border-rc-night/15">
                <Link
                  href={`/work/${s.slug}`}
                  className="group grid grid-cols-[auto_1fr_auto] items-baseline gap-x-4 py-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue md:grid-cols-8 md:gap-x-6"
                >
                  <span className={`${KICKER} tabular-nums text-rc-blue-700 md:col-span-1`}>{pad(i + 1)}</span>
                  <span className="font-poster text-[clamp(1.6rem,2.6vw,3rem)] uppercase leading-none transition-colors group-hover:text-rc-blue-700 md:col-span-3">{nameOf(s)}</span>
                  <span className="hidden text-sm text-rc-blue-700 md:col-span-3 md:block">{s.category}</span>
                  <span className="flex items-center justify-end gap-3 text-sm tabular-nums text-rc-blue-700 md:col-span-1">
                    {s.year}
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" weight="bold" />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      {/* 2. One colour band per project, each sliding up over the last */}
      <ol className="mt-20 md:mt-28">
        {CASE_STUDIES.map((s, i) => {
          const cover = s.cover;
          const w = cover ? Math.min(cover.width, 820) : 820;
          return (
            <li key={s.slug} className="hw-band sticky top-0 md:mb-[45svh] md:last:mb-0" style={{ zIndex: i + 1 }}>
              <Link
                href={`/work/${s.slug}`}
                className="group relative flex flex-col overflow-clip rounded-t-[2rem] px-5 pb-10 pt-24 shadow-[0_-24px_50px_-30px_rgb(26_36_47/0.5)] focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-current sm:px-6 md:min-h-[100svh] md:pt-28"
                style={{ backgroundColor: s.accent.bg, color: s.accent.ink }}
              >
                <CloudField className="hw-cloud" spots={BAND_SPOTS[i % BAND_SPOTS.length]} />

                <div className={`hw-meta ${KICKER} relative z-10 flex items-start justify-between gap-6`}>
                  <span className="tabular-nums">{pad(i + 1)}</span>
                  <span className="text-center">{s.category}</span>
                  <span className="tabular-nums">{s.year}</span>
                </div>

                <div className="relative mt-10 flex justify-center md:mt-8">
                  <div
                    className="hw-frame relative aspect-[16/10] overflow-clip rounded-[1.25rem] shadow-[0_30px_60px_-30px_rgb(26_36_47/0.55)] will-change-transform"
                    style={{ width: `min(100%, ${w}px, 84svh)`, backgroundColor: STUDY_GROUND[s.slug] }}
                  >
                    <div className="hw-img absolute inset-x-0 -inset-y-[5%] will-change-transform">
                      <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.14,1,0.34,1)] group-hover:scale-[1.04]">
                        {cover ? (
                          <Image src={cover.src} alt={cover.alt} fill quality={85} sizes="(min-width: 768px) 820px, 92vw" className="object-cover object-top" />
                        ) : (
                          <div className="@container absolute inset-0">
                            <StudyArt study={s} sizes="(min-width: 768px) 820px, 92vw" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="relative z-10 mt-auto grid grid-cols-1 items-end gap-x-6 gap-y-6 pt-12 md:grid-cols-8">
                  <h3 className="hw-name font-poster text-[clamp(3rem,8vw,9rem)] uppercase leading-[0.82] tracking-[-0.01em] [overflow-wrap:anywhere] md:col-span-6">{nameOf(s)}</h3>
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

      {/* 3. Every case study */}
      <div className="relative z-10 flex justify-center bg-rc-paper py-20">
        <Link
          href="/work"
          className="rc-pressable inline-flex h-11 items-center gap-2 rounded-full bg-rc-night px-6 text-sm font-medium text-rc-paper hover:bg-rc-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue"
        >
          All case studies
          <ArrowUpRight className="h-4 w-4" weight="bold" />
        </Link>
      </div>
    </section>
  );
}
