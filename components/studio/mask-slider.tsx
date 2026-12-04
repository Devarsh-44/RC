"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "@phosphor-icons/react";
import { gsap, Observer, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

export interface MaskSlide {
  key: string;
  title: string;
  /** Short line under the title, e.g. tags. */
  kicker: string;
  body: ReactNode;
  /** Background of the slide's stage (a CSS colour, e.g. var(--rc-deep)). */
  ground: string;
  art: ReactNode;
  cta: { href: string; label: string };
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Mask slider.
 *  - Stage: every slide is stacked; the incoming one wipes in through a
 *    clip-path mask from the side you are heading to, its art pushing in
 *    while the outgoing art drifts away. Only clip-path and GSAP-owned
 *    transforms are animated, so nothing fights React's inline styles.
 *  - Text: ONE title and ONE meta block. They leave through their mask,
 *    React swaps the copy, then they arrive from the other side. Titles can
 *    never stack on top of each other.
 *  - Input: buttons, arrow keys, drag/swipe (GSAP Observer). The wheel is
 *    left alone so the page keeps scrolling.
 */
export function MaskSlider({
  heading,
  intro,
  slides,
  label,
}: {
  heading: string;
  intro: string;
  slides: MaskSlide[];
  label: string;
}) {
  const root = useRef<HTMLElement>(null);
  const current = useRef(0);
  const busy = useRef(false);
  const dir = useRef<1 | -1>(1);
  const firstRender = useRef(true);
  const goRef = useRef<(d: 1 | -1) => void>(() => {});
  const [active, setActive] = useState(0);
  const N = slides.length;

  // Stage setup + the navigation function (inside the GSAP context).
  useGSAP(
    (_ctx, contextSafe) => {
      const q = gsap.utils.selector(root.current);
      q(".ms-slide").forEach((s, i) =>
        gsap.set(s, { zIndex: i === 0 ? 2 : 0, clipPath: i === 0 ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 0% 100%)" })
      );
      if (!prefersReducedMotion()) {
        gsap.from(q(".ms-text-in"), { yPercent: 110, duration: 1.2, delay: 0.15 });
        gsap.from(q(".ms-art")[0], { scale: 1.08, duration: 1.6 });
      }

      goRef.current = contextSafe!((d: 1 | -1) => {
        if (busy.current) return;
        busy.current = true;
        const reduce = prefersReducedMotion();
        const t = reduce ? 0.01 : 1.15;
        const from = current.current;
        const to = (from + d + N) % N;
        const stage = q(".ms-slide");
        const arts = q(".ms-art");
        dir.current = d;

        gsap.set(stage[to], { zIndex: 2, clipPath: d > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" });
        gsap.set(stage[from], { zIndex: 1 });

        gsap
          .timeline({
            defaults: { ease: "power4.inOut", duration: t },
            onComplete: () => {
              gsap.set(stage[from], { zIndex: 0, clipPath: "inset(0% 0% 0% 100%)" });
              gsap.set(arts[from], { xPercent: 0 });
              busy.current = false;
            },
          })
          .to(stage[to], { clipPath: "inset(0% 0% 0% 0%)" }, 0)
          .fromTo(arts[to], { xPercent: 18 * d, scale: 1.12 }, { xPercent: 0, scale: 1 }, 0)
          .to(arts[from], { xPercent: -16 * d }, 0)
          // Text leaves, then React swaps it (the arrival runs in the effect below).
          .to(
            q(".ms-text-in"),
            {
              yPercent: -110 * d,
              overwrite: true,
              duration: reduce ? 0.01 : 0.4,
              ease: "power3.in",
              stagger: 0.04,
              onComplete: () => {
                current.current = to;
                setActive(to);
              },
            },
            0
          );
      });
    },
    { scope: root }
  );

  // Text arrives after React has swapped the copy.
  useGSAP(
    () => {
      if (firstRender.current) {
        firstRender.current = false;
        return;
      }
      const reduce = prefersReducedMotion();
      gsap.fromTo(
        ".ms-text-in",
        { yPercent: 110 * dir.current },
        { yPercent: 0, duration: reduce ? 0.01 : 0.9, ease: "expo.out", stagger: 0.05, overwrite: true }
      );
    },
    { scope: root, dependencies: [active] }
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key === "ArrowRight") goRef.current(1);
      if (e.key === "ArrowLeft") goRef.current(-1);
    };
    window.addEventListener("keydown", onKey);
    const stage = root.current?.querySelector<HTMLElement>(".ms-stage");
    const obs = stage
      ? Observer.create({
          target: stage,
          type: "touch,pointer",
          dragMinimum: 6,
          tolerance: 40,
          onLeft: () => goRef.current(1),
          onRight: () => goRef.current(-1),
        })
      : null;
    return () => {
      window.removeEventListener("keydown", onKey);
      obs?.kill();
    };
  }, []);

  const slide = slides[active];

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label={label}
      className="relative grid min-h-[100dvh] grid-cols-1 bg-rc-night pt-24 lg:grid-cols-12 lg:pt-0"
    >
      {/* Text panel */}
      <div className="relative z-10 flex flex-col justify-between gap-10 px-4 pb-10 sm:px-6 lg:col-span-5 lg:px-12 lg:pb-12 lg:pt-32">
        <div>
          <h1 className="font-heading text-5xl font-semibold tracking-[-0.05em] text-rc-paper sm:text-7xl">
            {heading}
            <span className="text-rc-blue">.</span>
          </h1>
          <p className="mt-3 max-w-xs text-base text-rc-blue-300">{intro}</p>
        </div>

        <div aria-live="polite">
          <p className="text-sm tabular-nums text-rc-foil">
            {pad(active + 1)} of {pad(N)}
          </p>
          {/* Masks: padding keeps descenders inside the clip */}
          <div className="mt-3 overflow-clip pb-[0.12em]">
            <h2 className="ms-text-in font-heading text-4xl font-semibold leading-[1.08] tracking-[-0.04em] text-rc-paper sm:text-5xl">
              {slide.title}
            </h2>
          </div>
          <div className="mt-4 overflow-clip">
            <div className="ms-text-in">
              <p className="text-sm text-rc-foil">{slide.kicker}</p>
              <div className="mt-3 max-w-md text-base leading-relaxed text-rc-blue-300">{slide.body}</div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-6">
          <Link
            href={slide.cta.href}
            className="group rc-pressable inline-flex items-center gap-2 rounded-full bg-rc-almond py-1.5 pl-4 pr-1.5 text-sm font-medium text-rc-night hover:bg-rc-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue"
          >
            {slide.cta.label}
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rc-night/10 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
              <ArrowUpRight className="h-4 w-4" weight="bold" />
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <div className="flex gap-1.5" aria-hidden="true">
              {slides.map((s, i) => (
                <span
                  key={s.key}
                  className={cn(
                    "h-1 w-6 rounded-full transition-[background-color] duration-500",
                    i === active ? "bg-rc-foil" : "bg-rc-almond/15"
                  )}
                />
              ))}
            </div>
            <div className="flex gap-2">
              {([-1, 1] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => goRef.current(d)}
                  aria-label={d < 0 ? "Previous" : "Next"}
                  className="rc-pressable flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-rc-almond/25 text-rc-almond hover:border-rc-almond/60 hover:bg-rc-almond/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue"
                >
                  {d < 0 ? <ArrowLeft className="h-4 w-4" weight="bold" /> : <ArrowRight className="h-4 w-4" weight="bold" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mask stage */}
      <div className="ms-stage relative order-first aspect-[4/3] cursor-grab touch-pan-y select-none overflow-clip active:cursor-grabbing lg:order-none lg:col-span-7 lg:aspect-auto lg:min-h-[100dvh]">
        {slides.map((s, i) => (
          <div
            key={s.key}
            aria-hidden={i !== active}
            className="ms-slide absolute inset-0 flex items-center justify-center"
            style={{ backgroundColor: s.ground, clipPath: i === 0 ? undefined : "inset(0% 0% 0% 100%)" }}
          >
            <div className="ms-art @container relative aspect-[3/2] w-[88%] lg:w-[82%]">{s.art}</div>
          </div>
        ))}
        <p className="pointer-events-none absolute bottom-5 right-6 z-10 hidden text-sm text-rc-paper/80 mix-blend-difference lg:block">
          Drag, or use the arrow keys
        </p>
      </div>
    </section>
  );
}
