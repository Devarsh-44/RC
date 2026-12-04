"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { finishMorph, takeMorph } from "@/lib/route-morph";

/**
 * Destination of a project morph (see lib/route-morph.ts). If the visitor
 * arrived by clicking this project's thumbnail, the element starts exactly
 * where that thumbnail was and grows into place (FLIP), while the rest of the
 * page fades up around it. Otherwise it renders as-is.
 */
export function MorphTarget({ slug, className, children }: { slug: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const from = takeMorph(slug);
    if (!el || !from || prefersReducedMotion()) return;

    const to = el.getBoundingClientRect();
    if (!to.width || !to.height) return;

    // Everything else on the page fades up a beat later.
    const page = el.closest("main");
    const siblings = page
      ? Array.from(page.querySelectorAll<HTMLElement>(":scope > * > *")).filter((n) => !n.contains(el))
      : [];

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set([el, ...siblings], { clearProps: "transform,opacity,zIndex" });
        finishMorph();
      },
    });
    tl.fromTo(
      el,
      {
        x: from.left - to.left,
        y: from.top - to.top,
        scaleX: from.width / to.width,
        scaleY: from.height / to.height,
        transformOrigin: "0 0",
        zIndex: 30,
      },
      { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.85, ease: "expo.inOut" }
    ).fromTo(siblings, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out", stagger: 0.04 }, 0.35);

    return () => {
      tl.kill();
      gsap.set([el, ...siblings], { clearProps: "transform,opacity,zIndex" });
    };
  }, [slug]);

  return (
    <div ref={ref} className={className} style={{ position: "relative" }}>
      {children}
    </div>
  );
}
