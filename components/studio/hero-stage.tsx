"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { SpeedField } from "@/components/studio/speed-field";
import { PillButton } from "@/components/studio/motion-primitives";
import { HeroMeta } from "@/components/studio/hero-meta";
import { HeroReel } from "@/components/studio/hero-reel";

const ROLLER = ["brands.", "products.", "websites.", "systems.", "motion."];

/**
 * Home hero, centred:
 *   headline (line 2 is a word roller)
 *   brand reel: shuffle, settle on the capsule, fan out (then still)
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
      if (prefersReducedMotion()) return unhide();

      // 1. Headline rises out of its line masks while the reel shuffles.
      const split = SplitText.create(".hero-line", { type: "lines", mask: "lines" });
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .from(split.lines, { yPercent: 110, duration: 1.1 })
        .from(".hero-roller", { yPercent: 110, duration: 1.1 }, "<0.08")
        // copy lands as the fan-out begins (~1.75s into the reel)
        .from(".hero-fade", { opacity: 0, y: 18, duration: 0.9, stagger: 0.08 }, 1.75);
      // from() tweens have rendered their start states: safe to unhide.
      unhide();

      // 2. Word roller (the last word in the DOM is a clone of the first).
      const words = gsap.utils.toArray<HTMLElement>(".hero-roll-word", root.current);
      const roll = gsap.timeline({ repeat: -1, delay: 3.4 });
      for (let i = 1; i <= ROLLER.length; i++) {
        roll.to(words, { yPercent: -100 * i, duration: 0.75, ease: "power4.inOut" }, `+=${i === 1 ? 0 : 1.6}`);
      }
      roll.set(words, { yPercent: 0 });
      // Pause the roller while the hero is scrolled out of view.
      ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom top", onToggle: (self) => (self.isActive ? roll.resume() : roll.pause()) });

      // 3. Scroll: content lifts and dims as the next section arrives.
      gsap.to(".hero-content", {
        yPercent: -10,
        opacity: 0.3,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });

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
          className="px-4 font-heading text-[clamp(2.5rem,5.6vw,5rem)] font-semibold leading-[0.98] tracking-[-0.05em] text-rc-paper"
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
