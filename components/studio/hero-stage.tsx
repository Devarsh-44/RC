"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP, reducedMotionSet } from "@/lib/gsap";
import { SpeedField } from "@/components/studio/speed-field";
import { PillButton } from "@/components/studio/motion-primitives";
import { HeroMeta } from "@/components/studio/hero-meta";
import { HeroReel } from "@/components/studio/hero-reel";

const ROLLER = ["brands.", "products.", "websites.", "systems.", "motion."];

/**
 * Home hero, centred:
 *   headline (its one fast moment: the lines rise once)
 *   brand reel: the cards, still
 *   one sentence + actions, meta bar
 * The animated parts start hidden (`rc-hero-pending`, so the finished layout
 * never flashes before the intro); GSAP takes over once `ready`. Without JS
 * or with reduced motion everything is simply shown.
 */
export function HeroStage({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!ready) return;
      const unhide = () => root.current?.classList.remove("rc-hero-pending");
      if (reducedMotionSet()) return unhide();

      // The page's one fast moment (brand book v1.1): the headline rises out
      // of its line masks once. The word roller, the reel shuffle and the
      // scroll dimming are gone; everything else is still.
      const split = SplitText.create(".hero-line", { type: "lines", mask: "lines" });
      gsap
        .timeline({ defaults: { ease: "power2.out", duration: 0.4 } })
        .from(split.lines, { yPercent: 110 })
        .from(".hero-roller", { yPercent: 110 }, "<0.06");
      // from() tweens have rendered their start states: safe to unhide.
      unhide();

      return () => split.revert();
    },
    { scope: root, dependencies: [ready] }
  );

  return (
    <section ref={root} className="rc-hero-pending relative isolate flex min-h-[100svh] flex-col overflow-clip rc-grid-dark" aria-labelledby="hero-title">
      <noscript>
        <style>{".rc-hero-pending :is(.hero-line,.hero-roller,.hero-fade,.rc-reel-item){visibility:visible}"}</style>
      </noscript>
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-60">
        <SpeedField className="h-full w-full" />
        <div className="absolute inset-0 rc-hero-vignette" />
      </div>

      <div className="hero-content flex flex-1 flex-col items-center justify-center pb-10 pt-28 text-center">
        <h1
          id="hero-title"
          className="px-4 font-display text-[clamp(2.5rem,5.6vw,5rem)] leading-[0.98] tracking-[-0.05em] text-rc-paper"
        >
          {/* The sentence screen readers and search engines get; the rolling
              words below are visual only. */}
          <span className="sr-only">We design brands, products, websites, systems and motion.</span>
          <span aria-hidden="true" className="hero-line block">We design</span>
          <span aria-hidden="true" className="block overflow-clip pb-[0.06em]">
            <span className="hero-roller relative inline-flex h-[1.04em] overflow-clip align-bottom">
              <span className="flex flex-col items-center">
                {[...ROLLER, ROLLER[0]].map((word, i) => (
                  <span key={i} className="hero-roll-word block h-[1.04em] leading-[1.04]">
                    {word}
                  </span>
                ))}
              </span>
            </span>
          </span>
        </h1>

        <div className="mt-5 w-full sm:mt-7">
          <HeroReel ready={ready} />
        </div>

        <p className="hero-fade mt-6 max-w-md px-4 text-lg leading-relaxed text-rc-blue-300 sm:mt-8">
          An independent design studio. One person, from first sketch to live product.
        </p>
        <div className="hero-fade mt-7 flex flex-wrap items-center justify-center gap-3.5 px-4">
          <PillButton href="/start" variant="almond">
            Start a project
          </PillButton>
          <PillButton href="/work" variant="outline">
            See the work
          </PillButton>
        </div>
      </div>

      <div className="hero-fade relative px-4 sm:px-6 lg:px-8">
        <HeroMeta />
      </div>
    </section>
  );
}
