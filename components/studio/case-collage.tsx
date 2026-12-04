"use client";

import { useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "@phosphor-icons/react";
import type { CaseStudy } from "@/lib/studio-data";
import { StudyArt, STUDY_GROUND } from "@/components/studio/study-art";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { flood } from "@/lib/flood";
import { cn } from "@/lib/utils";

/**
 * A project card in its own colour: the name large at the top, the work
 * below. Clicking floods the screen in that colour and opens the case page,
 * whose hero is the same colour.
 */
export function CaseCard({ study, className, onHover }: { study: CaseStudy; className?: string; onHover?: (s: CaseStudy | null) => void }) {
  const router = useRouter();
  const href = `/work/${study.slug}`;
  return (
    <Link
      href={href}
      data-flood
      onMouseEnter={() => onHover?.(study)}
      onMouseLeave={() => onHover?.(null)}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        // Keyboard activation has no pointer position: flood from the card's centre.
        const r = e.currentTarget.getBoundingClientRect();
        const x = e.detail === 0 ? r.left + r.width / 2 : e.clientX;
        const y = e.detail === 0 ? r.top + r.height / 2 : e.clientY;
        flood(study.accent.bg, x, y, () => router.push(href));
      }}
      className={cn("group block rounded-[1.4rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue", className)}
      aria-label={`${study.shortTitle}: open the case study`}
    >
      <article
        className="flex aspect-[3/4] flex-col gap-3 rounded-[1.4rem] p-3.5 shadow-[0_18px_40px_-18px_rgba(31,42,54,0.45)] transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:-translate-y-2 group-hover:scale-[1.03]"
        style={{ backgroundColor: study.accent.bg, color: study.accent.ink }}
      >
        <h3 className="font-heading text-[clamp(1.35rem,2.1vw,2rem)] font-semibold leading-[0.95] tracking-[-0.045em]">{study.shortTitle}</h3>
        <div className="@container relative min-h-0 flex-1 overflow-clip rounded-[0.9rem]" style={{ backgroundColor: STUDY_GROUND[study.slug] }}>
          <StudyArt study={study} sizes="(min-width: 768px) 290px, 45vw" />
        </div>
      </article>
    </Link>
  );
}

/** Where each card lands, as fractions of the stage (x, y) and a tilt. */
const SPOTS = [
  { x: -0.36, y: -0.1, r: -7 },
  { x: -0.18, y: 0.13, r: 4 },
  { x: 0, y: -0.09, r: -2 },
  { x: 0.18, y: 0.12, r: 6 },
  { x: 0.36, y: -0.05, r: -4 },
  { x: -0.27, y: 0.02, r: 3 },
];

/**
 * Selected work as a scattered collage (desktop): the cards start stacked
 * in the centre and fan out to tilted spots as the section scrolls in. A tag
 * in the hovered project's colour follows the cursor. Phones get a two-up
 * grid with the same tilts.
 */
export function CaseCollage({ studies, title, kicker, level = "h2", className }: { studies: CaseStudy[]; title: string; kicker?: string; level?: "h1" | "h2"; className?: string }) {
  const Heading = level;
  const root = useRef<HTMLElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const tagLabel = useRef<HTMLSpanElement>(null);
  const hoverRef = useRef<(s: CaseStudy | null) => void>(() => {});

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        const stage = el.querySelector<HTMLElement>("[data-stage]")!;
        const cards = gsap.utils.toArray<HTMLElement>("[data-card]", el);
        const mid = (cards.length - 1) / 2;
        // Even spacing by count (not fixed spots), so neighbours only touch at
        // the corners: whichever card you click is the one you see.
        const spot = (i: number) => ({ ...SPOTS[i % SPOTS.length], x: (i - mid) * 0.2 });
        gsap.set(cards, { xPercent: -50, yPercent: -50 });
        if (prefersReducedMotion()) {
          cards.forEach((c, i) => gsap.set(c, { x: () => spot(i).x * stage.offsetWidth, y: () => spot(i).y * stage.offsetHeight, rotation: spot(i).r }));
          return;
        }
        gsap.fromTo(
          cards,
          { x: 0, y: (i) => (i - mid) * -6, rotation: (i) => (i - mid) * 3, scale: 0.82 },
          {
            x: (i) => spot(i).x * stage.offsetWidth,
            y: (i) => spot(i).y * stage.offsetHeight,
            rotation: (i) => spot(i).r,
            scale: 1,
            ease: "power2.out",
            stagger: { each: 0.04, from: "center" },
            scrollTrigger: { trigger: stage, start: "top 85%", end: "center 55%", scrub: 0.8, invalidateOnRefresh: true },
          }
        );

        // Cursor tag in the hovered project's colour.
        const t = tag.current!;
        const qx = gsap.quickTo(t, "x", { duration: 0.35, ease: "power3.out" });
        const qy = gsap.quickTo(t, "y", { duration: 0.35, ease: "power3.out" });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          qx(e.clientX - r.left);
          qy(e.clientY - r.top);
        };
        el.addEventListener("pointermove", move);
        hoverRef.current = (s) => {
          if (s) {
            t.style.backgroundColor = s.accent.bg;
            t.style.color = s.accent.ink;
            if (tagLabel.current) tagLabel.current.textContent = s.shortTitle;
          }
          gsap.to(t, { scale: s ? 1 : 0, opacity: s ? 1 : 0, duration: 0.3, ease: s ? "back.out(2.2)" : "power2.out" });
        };
        return () => {
          el.removeEventListener("pointermove", move);
          hoverRef.current = () => {};
        };
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} aria-label={title} className={cn("relative overflow-x-clip px-4 py-24 sm:px-6 lg:px-8", className)}>
      <div className="mx-auto max-w-6xl text-center">
        <Heading className="font-heading text-[clamp(2.75rem,7vw,6.5rem)] font-semibold leading-[0.92] tracking-[-0.055em] text-rc-night">{title}</Heading>
        {kicker && <p className="mx-auto mt-4 w-fit rounded-full bg-rc-almond px-3.5 py-1 text-sm text-rc-night">{kicker}</p>}
      </div>

      <div data-stage className="mx-auto mt-14 grid max-w-6xl grid-cols-2 gap-4 md:relative md:mt-10 md:block md:h-[min(78vh,720px)]">
        {studies.map((s, i) => (
          <div
            key={s.slug}
            data-card
            className={cn(
              "md:absolute md:left-1/2 md:top-1/2 md:w-[clamp(150px,17vw,240px)]",
              i % 2 ? "rotate-[3deg] md:rotate-0" : "-rotate-[3deg] md:rotate-0"
            )}
            style={{ zIndex: i + 1 }}
            onMouseEnter={(e) => (e.currentTarget.style.zIndex = "50")}
            onMouseLeave={(e) => (e.currentTarget.style.zIndex = String(i + 1))}
          >
            <CaseCard study={s} onHover={(x) => hoverRef.current(x)} />
          </div>
        ))}
      </div>

      {/* Cursor tag (fine pointers; scale 0 until a card is hovered) */}
      <div
        ref={tag}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-[60] -ml-3 -mt-3 hidden scale-0 items-center gap-1.5 rounded-full rounded-tl-none px-3.5 py-2 text-sm font-medium opacity-0 shadow-rc-preview md:flex"
      >
        <span ref={tagLabel} />
        <ArrowUpRight className="h-3.5 w-3.5" weight="bold" />
      </div>
    </section>
  );
}
