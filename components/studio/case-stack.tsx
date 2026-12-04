"use client";

import { useRef } from "react";
import { rememberMorph } from "@/lib/route-morph";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react";
import { CASE_STUDIES } from "@/lib/studio-data";
import { StudyArt, STUDY_GROUND } from "@/components/studio/study-art";
import { gsap, useGSAP } from "@/lib/gsap";

const pad = (n: number) => String(n).padStart(2, "0");
const STICK = 96; // px from the top where cards come to rest (below the nav)
const PEEK = 18; // px each earlier card stays visible above the next

/**
 * Rising cards. On md+ each card is sticky: the next one rises from below
 * (tilting flat as it arrives) and stacks over the last, which recedes,
 * scaling back and dimming. Mobile and reduced motion get a plain list.
 */
export function CaseStack() {
  const root = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const items = gsap.utils.toArray<HTMLElement>(".cs-item", root.current);
        const cards = gsap.utils.toArray<HTMLElement>(".cs-card", root.current);
        const shades = gsap.utils.toArray<HTMLElement>(".cs-shade", root.current);

        // First card arrives on load.
        gsap.from(cards[0], { y: 80, opacity: 0, duration: 1.2, ease: "expo.out", delay: 0.2 });

        items.forEach((item, i) => {
          // Rise: tilt from below into place.
          if (i > 0) {
            gsap.fromTo(
              cards[i],
              { y: 140, rotateX: 14, transformPerspective: 1400, transformOrigin: "50% 0%" },
              {
                y: 0,
                rotateX: 0,
                ease: "none",
                scrollTrigger: { trigger: item, start: "top bottom", end: `top ${STICK + i * PEEK + 120}px`, scrub: true },
              }
            );
          }
          // Recede: as the next card covers this one.
          const next = items[i + 1];
          if (next) {
            const tl = gsap.timeline({
              scrollTrigger: { trigger: next, start: "top bottom", end: `top ${STICK + (i + 1) * PEEK}px`, scrub: true },
            });
            tl.to(cards[i], { scale: 0.92 - (items.length - i) * 0.006, ease: "none" }, 0).to(shades[i], { opacity: 0.55, ease: "none" }, 0);
          }
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <ol ref={root} className="space-y-8 md:space-y-[18vh]">
      {CASE_STUDIES.map((study, i) => (
        <li
          key={study.slug}
          className="cs-item md:sticky"
          style={{ top: STICK + i * PEEK }}
        >
          <article className="cs-card relative origin-top overflow-clip rounded-[1.5rem] bg-rc-panel ring-1 ring-rc-almond/12 will-change-transform">
            <div className="grid grid-cols-1 gap-8 p-5 sm:p-7 md:min-h-[min(72vh,640px)] md:grid-cols-12 md:items-center lg:p-9">
              <Link
                href={`/work/${study.slug}`}
                onClick={(e) => rememberMorph(study.slug, e.currentTarget.querySelector("[data-morph-src]"))}
                className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue md:col-span-7"
                aria-label={`${study.shortTitle} case study`}
              >
                  <div
                    data-morph-src
                    className="@container relative aspect-[3/2] w-full overflow-clip rounded-[1.1rem] ring-1 ring-rc-almond/10"
                    style={{ backgroundColor: STUDY_GROUND[study.slug] }}
                  >
                    <div className="rc-tile-art absolute inset-0">
                      <StudyArt study={study} />
                    </div>
                  </div>
              </Link>

              <div className="flex flex-col gap-6 md:col-span-5">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-sm tabular-nums text-rc-foil">{pad(i + 1)}</span>
                  <span className="text-sm tabular-nums text-rc-blue-300">{study.year}</span>
                </div>
                <div>
                  <h2 className="font-heading text-3xl font-semibold leading-[1.05] tracking-[-0.04em] text-rc-paper sm:text-4xl">
                    {study.shortTitle}
                  </h2>
                  <p className="mt-2 text-sm text-rc-foil">{study.tags.join(" / ")}</p>
                  <p className="mt-4 text-base leading-relaxed text-rc-blue-300">{study.summary}</p>
                </div>
                <dl className="grid grid-cols-2 gap-4 border-t border-rc-almond/12 pt-5">
                  {study.metrics.slice(0, 2).map((m) => (
                    <div key={m.label} className="flex flex-col">
                      <dt className="text-sm text-rc-blue-300">{m.label}</dt>
                      <dd className="order-first font-heading text-2xl font-semibold tabular-nums tracking-[-0.03em] text-rc-paper">{m.value}</dd>
                    </div>
                  ))}
                </dl>
                <Link
                  href={`/work/${study.slug}`}
                  className="group rc-pressable inline-flex w-fit items-center gap-2 rounded-full bg-rc-almond py-1.5 pl-4 pr-1.5 text-sm font-medium text-rc-night hover:bg-rc-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue"
                >
                  Read the case study
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rc-night/10 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                    <ArrowUpRight className="h-4 w-4" weight="bold" />
                  </span>
                </Link>
              </div>
            </div>
            {/* Dims the card as the next one covers it */}
            <div aria-hidden="true" className="cs-shade pointer-events-none absolute inset-0 bg-rc-night opacity-0" />
          </article>
        </li>
      ))}
    </ol>
  );
}
