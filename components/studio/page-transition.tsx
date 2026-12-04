"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { morphPending } from "@/lib/route-morph";
import { curtainActive } from "@/lib/horizon";

/**
 * Page enter. Next.js (cacheComponents) shows pages through React <Activity>,
 * and Activity re-runs layout effects every time a page becomes visible, so
 * this rises the page in on first visits and cached returns alike.
 * When a project morph is pending, or the horizon curtain is covering the
 * page, those run the show instead.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion() || morphPending() || curtainActive()) return;
    const tween = gsap.fromTo(
      el,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.55, ease: "expo.out", clearProps: "opacity,transform" }
    );
    return () => {
      tween.kill();
      gsap.set(el, { clearProps: "opacity,transform" });
    };
  }, []);

  return (
    <div ref={root} className="flex flex-1 flex-col">
      {children}
    </div>
  );
}
