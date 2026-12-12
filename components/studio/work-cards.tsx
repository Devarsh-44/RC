"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { CASE_STUDIES, type CaseStudy, type CaseStudyMedia } from "@/lib/studio-data";
import { StudyArt, STUDY_GROUND } from "@/components/studio/study-art";
import { gsap, useGSAP, RISE } from "@/lib/gsap";
import { flood } from "@/lib/flood";
import { BigTitle } from "@/components/studio/big-title";
import { SwirlCloud } from "@/components/studio/swirl-cloud";
import { cn } from "@/lib/utils";

/**
 * The case studies as a row of tall colour cards you swipe through. Used on
 * /work (all five, as the page heading), on the home page ("Selected work")
 * and at the end of each case page ("More work").
 *
 * Each card is two-tone (a soft tint with a deeper band behind the picture),
 * with a small kicker, the project name and one line about it at the top, a
 * real screen rising from the bottom edge, and a round arrow button. The row
 * is a native horizontal scroller with snap points, so trackpads, touch,
 * the keyboard and the arrow buttons all move it, and nothing pins or
 * scrubs. Opening a card uses the colour flood.
 */

type Look = { top: string; band: string; ink: string; sub: string };
const LOOK: Record<string, Look> = {
  ri360: { top: "#F3D6D4", band: "#E39C98", ink: "var(--rc-night)", sub: "#6B2A28" },
  "rcintel-brand-system": { top: "#ECE4D6", band: "#CDBB9C", ink: "var(--rc-night)", sub: "#5E5140" },
  "safal-vidyalaya": { top: "#DCDBF0", band: "#8F8CC6", ink: "var(--rc-night)", sub: "#36336E" },
  "portfolio-v2": { top: "#F6DCD2", band: "#E69A80", ink: "var(--rc-night)", sub: "#6E3220" },
  tessra: { top: "#DCE6EC", band: "#5C8098", ink: "var(--rc-night)", sub: "#1F4257" },
  "wedding-rsvp": { top: "#E2EADD", band: "#A9BFA0", ink: "var(--rc-night)", sub: "#3D5236" },
};
const COUNT_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const FALLBACK: Look = { top: "#ECE7DE", band: "#C9BBA6", ink: "var(--rc-night)", sub: "#4A4A4A" };

/** The picture for a card: alternate a wide desktop screen and a tall phone screen. */
function pictureFor(s: CaseStudy, i: number): { media: CaseStudyMedia; tall: boolean } | null {
  const phone = s.screens?.[1]?.phone ?? s.screens?.[0]?.phone;
  const desk = s.cover ?? s.screens?.[0]?.desk;
  if (i % 2 === 1 && phone) return { media: phone, tall: true };
  if (desk) return { media: desk, tall: false };
  if (phone) return { media: phone, tall: true };
  return null;
}

export function WorkCards({
  studies = CASE_STUDIES,
  title = "Case studies.",
  lede,
  level = "h1",
  className,
}: {
  studies?: CaseStudy[];
  title?: string;
  lede?: string;
  level?: "h1" | "h2";
  className?: string;
}) {
  const Heading = level;
  // The count in the heading follows the data, so adding a project updates it.
  const line = lede ?? `${COUNT_WORDS[studies.length] ?? studies.length} projects, each told end to end.`;
  const CardTitle = level === "h1" ? "h2" : "h3";
  const root = useRef<HTMLElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const router = useRouter();
  const [edge, setEdge] = useState({ start: true, end: false });

  // Which ends of the row are reached (for the arrow buttons).
  const update = useCallback(() => {
    const el = row.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  }, []);
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const page = (dir: 1 | -1) => {
    const el = row.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("li");
    const step = card ? card.offsetWidth + 20 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  // Entrance: the heading settles, then the cards rise in one after another.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Plays when the row comes into view (straight away at the top of /work).
        const st = { trigger: root.current, start: "top 80%" };
        if (root.current?.querySelector(".wc-head")) gsap.from(".wc-head", { y: RISE.y, opacity: 0, duration: RISE.duration, ease: RISE.ease, delay: 0.1, scrollTrigger: st });
        gsap.from(".wc-card", { y: RISE.y * 2.5, rotate: (i) => (i % 2 ? 2.5 : -2.5), opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.09, delay: 0.2, scrollTrigger: st });
      });
      // Laptop: the cards float gently out of step as the row scrolls past.
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
        gsap.utils.toArray<HTMLElement>(".wc-float", root.current).forEach((el, i) => {
          gsap.fromTo(el, { y: i % 2 ? -14 : 18 }, { y: i % 2 ? 14 : -18, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  const open = (s: CaseStudy, e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.detail === 0 ? r.left + r.width / 2 : e.clientX;
    const y = e.detail === 0 ? r.top + r.height / 2 : e.clientY;
    flood(s.accent.bg, x, y, () => router.push(`/work/${s.slug}`));
  };

  return (
    <section ref={root} aria-labelledby={`wc-${level}-title`} className={cn("relative overflow-x-clip pb-20 pt-32 sm:pt-36", className)}>
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        {level === "h2" ? (
          <BigTitle id={`wc-${level}-title`} label={title.replace(/\.$/, "")} meta={`${String(studies.length).padStart(2, "0")} projects`} />
        ) : (
          <Heading id={`wc-${level}-title`} className="wc-head font-heading text-[clamp(1.75rem,3.4vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.035em] text-rc-night">
            {title} <span className="text-rc-blue-700">{line}</span>
          </Heading>
        )}
      </div>

      {/* The row lines up with the page's left edge and runs off the right */}
      <ul
        ref={row}
        aria-label={title.replace(/\.$/, "")}
        className="wc-row mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain -mb-10 pb-28 pt-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ paddingInline: "max(1rem, calc((100vw - 72rem) / 2 + 2rem))", scrollPaddingInline: "max(1rem, calc((100vw - 72rem) / 2 + 2rem))" }}
      >
        {studies.map((s, i) => {
          const look = LOOK[s.slug] ?? FALLBACK;
          const pic = pictureFor(s, i);
          return (
            <li key={s.slug} className="wc-card shrink-0 snap-start">
              <div className="wc-float">
              <Link
                href={`/work/${s.slug}`}
                data-flood
                onClick={(e) => open(s, e)}
                aria-label={`${s.shortTitle}: ${s.category}. Open the case study`}
                className="group relative flex aspect-[440/560] w-[min(82vw,420px)] flex-col overflow-clip rounded-[1.75rem] wc-surface transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:-translate-y-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue sm:w-[min(60vw,420px)] lg:w-[400px]"
                style={{ backgroundColor: look.top, color: look.ink }}
              >
                {/* Deeper band behind the lower part of the picture */}
                <span aria-hidden="true" className="wc-band absolute inset-x-0 bottom-0 h-[34%]" style={{ backgroundColor: look.band }} />
                {/* A swirl cloud drifting in beside the picture */}
                <span aria-hidden="true" className={cn("pointer-events-none absolute z-[2] w-[34%]", i % 2 ? "bottom-[22%] right-[-9%]" : "bottom-[24%] left-[-9%]")}>
                  <span className="sc-bob block" style={{ animationDelay: `${-i * 1.7}s` }}>
                    <SwirlCloud variant={(i % 3) as 0 | 1 | 2} className="h-auto w-full drop-shadow-[0_8px_12px_rgba(31,42,54,0.16)]" />
                  </span>
                </span>
                {/* Light falling on the top of the card */}
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] rounded-[inherit] bg-[linear-gradient(180deg,rgba(255,255,255,0.38)_0%,rgba(255,255,255,0)_28%)]" />

                <div className="relative z-10 px-7 pt-7 sm:px-8 sm:pt-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.08em]" style={{ color: look.sub }}>
                    {s.year} · {s.tags[0]}
                  </p>
                  <CardTitle className="mt-2 font-heading text-[clamp(1.5rem,2.4vw,1.95rem)] font-semibold leading-[1.08] tracking-[-0.03em]">{s.shortTitle}</CardTitle>
                  <p className="mt-2 text-[0.95rem] leading-snug" style={{ color: look.sub }}>
                    {s.category}
                  </p>
                </div>

                {/* The work, rising from the bottom edge */}
                <div className="relative mt-auto flex h-[58%] items-end justify-center">
                  {pic ? (
                    pic.tall ? (
                      <div className="relative h-[96%] translate-y-[8%] aspect-[780/1688] overflow-clip rounded-t-[1.4rem] wc-phone transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:translate-y-[4%]">
                        <Image src={pic.media.src} alt="" fill sizes="200px" className="object-cover object-top" />
                      </div>
                    ) : (
                      <div className="relative ml-[14%] h-[88%] w-[118%] translate-y-[6%] overflow-clip rounded-tl-[1rem] wc-screen transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:translate-y-[2%]">
                        <Image src={pic.media.src} alt="" fill sizes="480px" className="object-cover object-left-top" />
                      </div>
                    )
                  ) : (
                    <div className="@container relative h-[96%] translate-y-[8%] aspect-[3/4] -rotate-[3deg] overflow-clip rounded-[1.1rem] wc-screen transition-transform duration-700 group-hover:-rotate-1" style={{ backgroundColor: STUDY_GROUND[s.slug] }}>
                      <StudyArt study={s} sizes="260px" />
                    </div>
                  )}
                </div>

                {/* Round arrow, bottom right */}
                <span
                  aria-hidden="true"
                  className="absolute bottom-5 right-5 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-rc-card text-rc-night shadow-[0_0_0_1px_rgba(31,42,54,0.08),0_1px_2px_rgba(31,42,54,0.12),0_8px_18px_-6px_rgba(31,42,54,0.4),inset_0_1px_0_rgba(255,255,255,0.9)] transition-transform duration-300 group-hover:scale-110"
                >
                  <CaretRight className="h-4 w-4" weight="bold" />
                </span>
              </Link>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mx-auto flex w-full max-w-6xl justify-end gap-3 px-4 sm:px-6 lg:px-8">
        {([-1, 1] as const).map((dir) => {
          const disabled = dir < 0 ? edge.start : edge.end;
          const Icon = dir < 0 ? CaretLeft : CaretRight;
          return (
            <button
              key={dir}
              type="button"
              onClick={() => page(dir)}
              disabled={disabled}
              aria-label={dir < 0 ? "Previous case studies" : "Next case studies"}
              className={cn(
                "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-rc-night/[0.07] text-rc-night transition-[background-color,opacity] duration-200 hover:bg-rc-night/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue",
                disabled && "cursor-default opacity-35 hover:bg-rc-night/[0.07]"
              )}
            >
              <Icon className="h-4 w-4" weight="bold" />
            </button>
          );
        })}
      </div>
    </section>
  );
}
