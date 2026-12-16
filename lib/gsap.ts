"use client";

/**
 * Single place where GSAP plugins are registered (client only).
 * Import { gsap, ScrollTrigger, SplitText, Flip, Observer, MotionPathPlugin, useGSAP } from here,
 * never from "gsap" directly, so registration always happens first.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { Observer } from "gsap/Observer";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, Flip, Observer, MotionPathPlugin);
  gsap.defaults({ ease: "expo.out", duration: 0.9 });
  // Phones resize the viewport as the address bar shows and hides; refreshing
  // every pin on that made sections jump while scrolling.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

/** Brand curves (mirror the CSS custom properties in globals.css). */
export const EASE = {
  out: "expo.out",
  inOut: "power4.inOut",
  drawer: "power3.out",
};

/**
 * The one reveal: blocks rise this far and fade in over this long as they
 * scroll into view, on every page. RevealBlock (motion-primitives.tsx) mirrors it.
 */
export const RISE = { y: 36, duration: 0.95, ease: "expo.out" } as const;

/**
 * Mantissa motion rule (brand book v1.1, section 6): one fast moment per page,
 * everything else still. 200-400 ms, ease-out, and none at all with reduced
 * motion.
 *
 *  - STILL: a media query that never matches. The RCintel scroll animations
 *    are parked behind it, so every page takes its still (reduced-motion)
 *    path, which already shows every part in its final place.
 *  - MOMENT: the query for the one moment a page keeps.
 *  - prefersReducedMotion(): true on this site, so code that asks it stays
 *    still. reducedMotionSet() reads the visitor's real setting.
 */
export const STILL = "not all";
export const MOMENT = "(prefers-reduced-motion: no-preference)";

export function prefersReducedMotion() {
  return true;
}

export function reducedMotionSet() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The one moment on a page: its title rises out of its line mask once, in
 * 400 ms with a soft ease-out. Returns a cleanup for useGSAP.
 */
export function titleMoment(targets: gsap.DOMTarget) {
  if (reducedMotionSet()) return () => {};
  const split = SplitText.create(targets, { type: "lines,chars", mask: "lines" });
  const tween = gsap.from(split.chars, { yPercent: 110, duration: 0.4, ease: "power2.out", stagger: 0.008 });
  return () => {
    tween.kill();
    split.revert();
  };
}

export { gsap, ScrollTrigger, SplitText, Flip, Observer, MotionPathPlugin, useGSAP };
