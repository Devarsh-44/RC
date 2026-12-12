"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react";
import { CASE_STUDIES, type CaseStudy } from "@/lib/studio-data";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { afterTransition } from "@/lib/horizon";

const pad = (n: number) => String(n).padStart(2, "0");
const KICKER = "font-mono text-xs uppercase tracking-[0.18em]";
const nameOf = (s: CaseStudy) => s.shortTitle.replace(/\s*\(.*\)\s*$/, "");

/**
 * Home "Selected work", in the same poster style as /work.
 *  1. A big SELECTED WORK title with a numbered index of the projects.
 *     Each row opens its case study, so the pictures live on /work only.
 *  2. A way through to every case study.
 */
export function HomeWork() {
  const root = useRef<HTMLElement>(null);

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

            return () => {
              title.revert();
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

      {/* 2. Every case study */}
      <div className="flex justify-center py-16 md:py-20">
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
