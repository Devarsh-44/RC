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

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export { gsap, ScrollTrigger, SplitText, Flip, Observer, MotionPathPlugin, useGSAP };
