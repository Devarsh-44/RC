"use client";

import type { RefObject } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";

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
                duration: 1.1,
                ease: "expo.out",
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
