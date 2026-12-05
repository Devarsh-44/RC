"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { CASE_STUDIES, type CaseStudy, type CaseStudyMedia } from "@/lib/studio-data";
import { StudyArt, STUDY_GROUND } from "@/components/studio/study-art";
import { gsap, useGSAP } from "@/lib/gsap";
import { flood } from "@/lib/flood";
import { cn } from "@/lib/utils";

/**
 * /work: the case studies as a row of tall colour cards you swipe through.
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
  "wedding-rsvp": { top: "#DFE7EF", band: "#9DB4CB", ink: "var(--rc-night)", sub: "#2F4A63" },
};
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

export function WorkCards() {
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
        gsap.from(".wc-head > *", { y: 24, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.08, delay: 0.15 });
        gsap.from(".wc-card", { y: 60, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, delay: 0.3 });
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
    <section ref={root} aria-labelledby="wc-title" className="relative overflow-x-clip pb-20 pt-32 sm:pt-36">
      <div className="wc-head mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <h1 id="wc-title" className="font-heading text-[clamp(1.75rem,3.4vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.035em] text-rc-night">
          Case studies. <span className="text-rc-blue-700">Five projects, each told end to end.</span>
        </h1>
      </div>

      {/* The row lines up with the page's left edge and runs off the right */}
      <ul
        ref={row}
        aria-label="Case studies"
        className="wc-row mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain pb-10 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ paddingInline: "max(1rem, calc((100vw - 72rem) / 2 + 2rem))", scrollPaddingInline: "max(1rem, calc((100vw - 72rem) / 2 + 2rem))" }}
      >
        {CASE_STUDIES.map((s, i) => {
          const look = LOOK[s.slug] ?? FALLBACK;
          const pic = pictureFor(s, i);
          return (
            <li key={s.slug} className="wc-card shrink-0 snap-start">
              <Link
                href={`/work/${s.slug}`}
                data-flood
                onClick={(e) => open(s, e)}
                aria-label={`${s.shortTitle}: ${s.category}. Open the case study`}
                className="group relative flex aspect-[440/560] w-[min(82vw,420px)] flex-col overflow-clip rounded-[1.75rem] shadow-[0_2px_4px_rgba(31,42,54,0.06),0_14px_30px_-16px_rgba(31,42,54,0.35)] transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:-translate-y-1.5 hover:shadow-[0_2px_4px_rgba(31,42,54,0.06),0_30px_60px_-24px_rgba(31,42,54,0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue sm:w-[min(60vw,420px)] lg:w-[400px]"
                style={{ backgroundColor: look.top, color: look.ink }}
              >
                {/* Deeper band behind the lower part of the picture */}
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[34%]" style={{ backgroundColor: look.band }} />

                <div className="relative z-10 px-7 pt-7 sm:px-8 sm:pt-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.08em]" style={{ color: look.sub }}>
                    {s.year} · {s.tags[0]}
                  </p>
                  <h2 className="mt-2 font-heading text-[clamp(1.5rem,2.4vw,1.95rem)] font-semibold leading-[1.08] tracking-[-0.03em]">{s.shortTitle}</h2>
                  <p className="mt-2 text-[0.95rem] leading-snug" style={{ color: look.sub }}>
                    {s.category}
                  </p>
                </div>

                {/* The work, rising from the bottom edge */}
                <div className="relative mt-auto flex h-[58%] items-end justify-center">
                  {pic ? (
                    pic.tall ? (
                      <div className="relative h-[96%] translate-y-[8%] aspect-[780/1688] overflow-clip rounded-t-[1.4rem] shadow-[0_-6px_30px_-10px_rgba(0,0,0,0.35)] ring-[5px] ring-rc-night/90 transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:translate-y-[4%]">
                        <Image src={pic.media.src} alt="" fill sizes="200px" className="object-cover object-top" />
                      </div>
                    ) : (
                      <div className="relative ml-[14%] h-[88%] w-[118%] translate-y-[6%] overflow-clip rounded-tl-[1rem] shadow-[0_-6px_30px_-10px_rgba(0,0,0,0.35)] ring-1 ring-black/10 transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:translate-y-[2%]">
                        <Image src={pic.media.src} alt="" fill sizes="480px" className="object-cover object-left-top" />
                      </div>
                    )
                  ) : (
                    <div className="@container relative h-[96%] translate-y-[8%] aspect-[3/4] -rotate-[3deg] overflow-clip rounded-[1.1rem] shadow-[0_-6px_30px_-10px_rgba(0,0,0,0.3)] transition-transform duration-700 group-hover:-rotate-1" style={{ backgroundColor: STUDY_GROUND[s.slug] }}>
                      <StudyArt study={s} sizes="260px" />
                    </div>
                  )}
                </div>

                {/* Round arrow, bottom right */}
                <span
                  aria-hidden="true"
                  className="absolute bottom-5 right-5 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-rc-card/95 text-rc-night shadow-[0_4px_12px_-4px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:scale-110"
                >
                  <CaretRight className="h-4 w-4" weight="bold" />
                </span>
              </Link>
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
