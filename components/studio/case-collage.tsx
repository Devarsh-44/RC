"use client";

import { useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "@phosphor-icons/react";
import type { CaseStudy } from "@/lib/studio-data";
import { StudyArt, STUDY_GROUND } from "@/components/studio/study-art";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { afterTransition } from "@/lib/horizon";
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
        className="rc-deep-card relative flex aspect-[3/4] flex-col gap-3 rounded-[1.4rem] p-3.5 transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:-translate-y-4 group-hover:scale-[1.04]"
        style={{ backgroundColor: study.accent.bg, color: study.accent.ink }}
      >
        <h3 className="font-heading text-[clamp(1.35rem,2.1vw,2rem)] font-semibold leading-[0.95] tracking-[-0.045em]">{study.shortTitle}</h3>
        <div className="@container relative min-h-0 flex-1 overflow-clip rounded-[0.9rem] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06),0_6px_14px_-8px_rgba(0,0,0,0.35)]" style={{ backgroundColor: STUDY_GROUND[study.slug] }}>
          <StudyArt study={study} sizes="(min-width: 768px) 290px, 45vw" />
        </div>
      </article>
    </Link>
  );
}

/** Resting tilt (deg) and lift (px) for each card in the row: small and
 *  uneven, like cards laid down by hand. */
const REST = [
  { r: -2.5, y: 6 },
  { r: 1.8, y: -8 },
  { r: -1.2, y: 4 },
  { r: 2.4, y: -6 },
  { r: -1.8, y: 8 },
  { r: 1.4, y: -4 },
];

/**
 * Selected work as a dealt row of cards (desktop), in the style of the case
 * pages' "By the numbers": cards overlap slightly, each at a small tilt, with
 * layered shadows and a soft floor shadow for depth. They wait as a pile in
 * the middle and deal out into the row as the section scrolls in; hovering
 * lifts a card to the front. A tag in the hovered project's colour follows
 * the cursor. Phones get a two-up grid with the same tilts.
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
      // Set up after any page transition, in an idle moment, so opening a
      // case page (which ends with this row) doesn't pay for it up front.
      let mm: gsap.MatchMedia | null = null;
      const cancel = afterTransition([() => {
        mm = gsap.matchMedia(el);
        mm.add("(min-width: 768px)", () => {
          const stage = el.querySelector<HTMLElement>("[data-stage]")!;
          const cards = gsap.utils.toArray<HTMLElement>("[data-card]", el);
          const mid = (cards.length - 1) / 2;
          const rest = (i: number) => REST[i % REST.length];
          // How far each card is from the row's centre: the pile starts there.
          const toCentre = (c: HTMLElement) => stage.offsetWidth / 2 - (c.offsetLeft + c.offsetWidth / 2);
          if (prefersReducedMotion()) {
            cards.forEach((c, i) => gsap.set(c, { rotation: rest(i).r, y: rest(i).y }));
            return;
          }
          gsap.fromTo(
            cards,
            { x: (_i, c: HTMLElement) => toCentre(c), y: (i) => (i - mid) * -5, rotation: (i) => (i - mid) * 4, scale: 0.86 },
            {
              x: 0,
              y: (i) => rest(i).y,
              rotation: (i) => rest(i).r,
              scale: 1,
              ease: "power2.out",
              stagger: { each: 0.05, from: "center" },
              scrollTrigger: { trigger: stage, start: "top 85%", end: "center 55%", scrub: 0.8, invalidateOnRefresh: true },
            }
          );
          gsap.fromTo(".cc-floor", { scaleX: 0.3, opacity: 0 }, { scaleX: 1, opacity: 1, ease: "power2.out", scrollTrigger: { trigger: stage, start: "top 85%", end: "center 55%", scrub: 0.8 } });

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
      }]);
      return () => {
        cancel();
        mm?.revert();
      };
    },
    { scope: root }
  );

  return (
    <section ref={root} aria-label={title} className={cn("relative overflow-x-clip px-4 py-24 sm:px-6 lg:px-8", className)}>
      <div className="mx-auto max-w-6xl text-center">
        <Heading className="font-heading text-[clamp(2.75rem,7vw,6.5rem)] font-semibold leading-[0.92] tracking-[-0.055em] text-rc-night">{title}</Heading>
        {kicker && <p className="mx-auto mt-4 w-fit rounded-full bg-rc-almond px-3.5 py-1 text-sm text-rc-night">{kicker}</p>}
      </div>

      <div data-stage className="relative mx-auto mt-14 grid max-w-6xl grid-cols-2 gap-4 md:mt-16 md:flex md:items-center md:justify-center md:gap-0 md:py-12">
        {/* Soft floor shadow under the row (desktop) */}
        <div aria-hidden="true" className="cc-floor pointer-events-none absolute inset-x-[8%] bottom-0 hidden h-24 bg-[radial-gradient(closest-side,rgba(31,42,54,0.28),transparent)] md:block" />
        {studies.map((s, i) => (
          <div
            key={s.slug}
            data-card
            className={cn(
              "relative will-change-transform md:w-[clamp(180px,18vw,250px)] md:shrink-0",
              i > 0 && "md:-ml-8",
              // Phones: an odd last card sits centred under the pairs
              studies.length % 2 === 1 && i === studies.length - 1 && "col-span-2 mx-auto w-[calc(50%-0.5rem)] md:mx-0 md:col-span-1",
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
