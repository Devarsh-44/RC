"use client";

import type { RefObject } from "react";
import { gsap, SplitText, useGSAP, RISE } from "@/lib/gsap";

/**
 * Section headings rise out of their line masks as they come into view: the
 * same move, curve and timing as the hero headline (hero-stage.tsx), so the
 * home page keeps one reveal family. Plays once. With reduced motion or
 * without JS the heading is simply shown.
 */
export function useLineReveal(
  scope: RefObject<HTMLElement | null>,
  selector: string,
  { delay = 0 }: { delay?: number } = {}
) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const splits = gsap.utils.toArray<HTMLElement>(selector, scope.current).map((el) =>
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            // Re-split once the web font lands or the width changes; returning the
            // tween lets SplitText keep its progress across re-splits.
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 110,
                duration: RISE.duration,
                ease: RISE.ease,
                stagger: 0.08,
                delay,
                scrollTrigger: { trigger: el, start: "top 85%", once: true },
              }),
          })
        );
        return () => splits.forEach((s) => s.revert());
      });
      return () => mm.revert();
    },
    { scope }
  );
}

/**
 * Dark rounded bands grow into place as they scroll in: they start a little
 * smaller and lower, and reach full size as their top passes a third of the
 * screen. Scrubbed, so it follows the scroll both ways.
 */
export function useBandGrow(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          scope.current,
          { scale: 0.92, y: 60 },
          {
            scale: 1,
            y: 0,
            ease: "none",
            scrollTrigger: { trigger: scope.current, start: "top bottom", end: "top 35%", scrub: 0.6 },
          }
        );
      });
      return () => mm.revert();
    },
    { scope }
  );
}

/**
 * Words brighten one by one as you read down the paragraph, following the
 * scroll both ways (the same read-along used on Services, About and the case
 * studies). With reduced motion the text is simply shown at full strength.
 */
export function useWordFade(scope: RefObject<HTMLElement | null>, selector: string) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const splits = gsap.utils.toArray<HTMLElement>(selector, scope.current).map((el) => {
          const split = SplitText.create(el, { type: "words" });
          gsap.fromTo(
            split.words,
            { opacity: 0.16 },
            {
              opacity: 1,
              stagger: 0.06,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 55%", scrub: true },
            }
          );
          return split;
        });
        return () => splits.forEach((s) => s.revert());
      });
      return () => mm.revert();
    },
    { scope }
  );
}
