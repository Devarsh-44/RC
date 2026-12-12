"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * A section name set big in the poster face, with a small count on the right
 * and a hairline under it. The letters rise out of a mask, the line draws
 * across and the count fades in as the title scrolls into view (the same
 * title as the Media page). With reduced motion it is simply shown.
 */
export function BigTitle({
  id,
  label,
  meta,
  size = "text-[clamp(3.25rem,9vw,9.5rem)]",
  metaTone = "text-rc-blue-700",
  className,
}: {
  id: string;
  label: string;
  meta?: string;
  size?: string;
  metaTone?: string;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(el.querySelector(".bt-title")!, { type: "words,chars", mask: "chars" });
        gsap
          .timeline({ scrollTrigger: { trigger: el, start: "top 85%" } })
          .from(split.chars, { yPercent: 110, duration: 1, ease: "expo.out", stagger: 0.03 }, 0)
          .from(el.querySelector(".bt-rule"), { scaleX: 0, duration: 1.2, ease: "expo.out" }, 0.1)
          .from(el.querySelector(".bt-meta"), { opacity: 0, y: 10, duration: 0.8, ease: "power2.out" }, 0.35);
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <div ref={root} className={cn("bt", className)}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 pb-4">
        <h2 id={id} className={cn("bt-title font-poster uppercase leading-[0.82] tracking-[-0.01em]", size)}>
          {label}
        </h2>
        {meta && <span className={cn("bt-meta shrink-0 pb-2 font-mono text-xs uppercase tabular-nums tracking-[0.18em]", metaTone)}>{meta}</span>}
      </div>
      <span aria-hidden="true" className="bt-rule block h-px origin-left bg-current opacity-20" />
    </div>
  );
}
