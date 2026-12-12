"use client";

import { useEffect } from "react";
import { gsap } from "@/lib/gsap";

/**
 * Light smooth scrolling for mouse wheels and trackpads.
 *
 * The wheel sets a target and the page eases toward it each frame, so a flick
 * glides to a stop instead of jumping in steps. Touch, keyboard, the scrollbar
 * and anchor links keep the browser's own scrolling; when they move the page we
 * simply follow. Off with reduced motion, on touch-only devices, with
 * ctrl/cmd + wheel (zoom), while the page is locked (open menu) and inside any
 * element that scrolls on its own (horizontal rows, sheets, code blocks).
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");

    let target = window.scrollY;
    let current = window.scrollY;
    let lastSet = -1;
    let running = false;

    const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;

    const locked = () =>
      document.body.style.overflow === "hidden" || document.documentElement.style.overflow === "hidden";

    // Does an element between the target and the page want this wheel itself?
    const ownScroller = (from: EventTarget | null, dx: number, dy: number) => {
      let el = from instanceof Element ? from : null;
      while (el && el !== document.body && el !== document.documentElement) {
        if (el.hasAttribute("data-native-scroll")) return true;
        const cs = getComputedStyle(el);
        const vy = /(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1;
        const vx = /(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1;
        if (vy && dy !== 0) {
          const atTop = el.scrollTop <= 0;
          const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
          if ((dy < 0 && !atTop) || (dy > 0 && !atEnd)) return true;
        }
        if (vx && dx !== 0) return true;
        el = el.parentElement;
      }
      return false;
    };

    const tick = (_t: number, dt: number) => {
      // Someone else moved the page (keyboard, scrollbar, a link): follow it.
      if (lastSet >= 0 && Math.abs(window.scrollY - lastSet) > 2) {
        stop();
        return;
      }
      const k = 1 - Math.exp(-(dt || 16) / 95);
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.5) current = target;
      window.scrollTo({ top: current, behavior: "instant" as ScrollBehavior });
      lastSet = window.scrollY;
      if (current === target) stop();
    };

    const start = () => {
      if (running) return;
      running = true;
      gsap.ticker.add(tick);
    };

    function stop() {
      if (!running) return;
      running = false;
      lastSet = -1;
      gsap.ticker.remove(tick);
      target = current = window.scrollY;
    }

    const onWheel = (e: WheelEvent) => {
      if (reduce.matches || !fine.matches) return;
      if (e.defaultPrevented || e.ctrlKey || e.metaKey) return;
      if (locked()) return;
      // Mostly sideways gestures belong to whatever scrolls sideways.
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (ownScroller(e.target, e.deltaX, e.deltaY)) return;

      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
      if (!running) target = current = window.scrollY;
      target = Math.max(0, Math.min(maxScroll(), target + e.deltaY * unit));
      e.preventDefault();
      start();
    };

    // A route change or resize can change where we are; start from the page.
    const onResize = () => {
      if (!running) target = current = window.scrollY;
      else target = Math.min(target, maxScroll());
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
      stop();
    };
  }, []);

  return null;
}
