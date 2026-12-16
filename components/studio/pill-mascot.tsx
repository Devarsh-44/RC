"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useReducedMotion } from "@/lib/still";
import { cn } from "@/lib/utils";

interface PillMascotProps {
  className?: string;
}

/**
 * Interactive Pill Mascot using the exact official geometry and palette
 * from the RCintel brand kit badge (kept on the Mantissa site).
 * Responds to pointer movement with spring physics, blinks naturally, and bounces on click.
 */
export function PillMascot({ className }: PillMascotProps) {
  const containerRef = useRef<HTMLButtonElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [blinking, setBlinking] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawEyeX = useMotionValue(0);
  const rawEyeY = useMotionValue(0);
  const rawRotate = useMotionValue(0);
  const rawScale = useMotionValue(1);

  const springConfig = { stiffness: 160, damping: 14, mass: 0.8 };
  const pillX = useSpring(rawX, springConfig);
  const pillY = useSpring(rawY, springConfig);
  const pillRotate = useSpring(rawRotate, springConfig);
  const pillScale = useSpring(rawScale, { stiffness: 320, damping: 14 });
  const eyeX = useSpring(rawEyeX, { stiffness: 220, damping: 18 });
  const eyeY = useSpring(rawEyeY, { stiffness: 220, damping: 18 });

  // Only do anything while the mascot is actually on screen. It used to
  // listen to every mouse move on every page and measure itself each time,
  // forcing a layout mid-frame while scroll animations were running.
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Natural periodic blink
  useEffect(() => {
    if (shouldReduceMotion || !onScreen) return;
    let timeoutId: number;
    const scheduleBlink = () => {
      const next = 2800 + Math.random() * 2600;
      timeoutId = window.setTimeout(() => {
        setBlinking(true);
        window.setTimeout(() => setBlinking(false), 140);
        scheduleBlink();
      }, next);
    };
    scheduleBlink();
    return () => window.clearTimeout(timeoutId);
  }, [shouldReduceMotion, onScreen]);

  // Gentle pointer tracking across the viewport, at most once a frame, using
  // a position measured on scroll/resize rather than on every move.
  useEffect(() => {
    if (shouldReduceMotion || !onScreen) return;
    const el = containerRef.current;
    if (!el) return;
    let centre = { x: 0, y: 0 };
    const measure = () => {
      const r = el.getBoundingClientRect();
      centre = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };
    measure();
    let frame = 0;
    let pt = { x: 0, y: 0 };
    const apply = () => {
      frame = 0;
      const dx = Math.max(-1, Math.min(1, (pt.x - centre.x) / 380));
      const dy = Math.max(-1, Math.min(1, (pt.y - centre.y) / 380));
      rawX.set(dx * 5);
      rawY.set(dy * 4);
      rawRotate.set(dx * 4.5);
      rawEyeX.set(dx * 4.2);
      rawEyeY.set(dy * 3.2);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pt = { x: e.clientX, y: e.clientY };
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onScroll = () => requestAnimationFrame(measure);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [shouldReduceMotion, onScreen, rawX, rawY, rawRotate, rawEyeX, rawEyeY]);

  const handleBounce = () => {
    if (shouldReduceMotion) return;
    rawScale.set(0.88);
    rawRotate.set((Math.random() > 0.5 ? 1 : -1) * 9);
    setBlinking(true);
    window.setTimeout(() => {
      rawScale.set(1.06);
      setBlinking(false);
    }, 110);
    window.setTimeout(() => {
      rawScale.set(1);
      rawRotate.set(0);
    }, 260);
  };

  return (
    <button
      ref={containerRef}
      type="button"
      onClick={handleBounce}
      aria-label="Capsule mascot, click to bounce"
      className={cn(
        "group relative cursor-pointer select-none rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rc-blue",
        className
      )}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 200 200"
        className="h-full w-full drop-shadow-rc-mascot"
      >
        <defs>
          <radialGradient id="rcPillHlb" cx="0.32" cy="0.25" r="0.85">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.18" />
            <stop offset="0.55" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.16" />
          </radialGradient>
          <linearGradient id="rcPillPlb" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.08" />
          </linearGradient>
          <filter id="rcPillBlb" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
        </defs>

        {/* Blue-Gray Official Badge Circle */}
        <circle cx="100" cy="100" r="98" style={{ fill: "var(--rc-blue)" }} />
        <circle cx="100" cy="100" r="98" fill="url(#rcPillHlb)" />
        <circle
          cx="100"
          cy="100"
          r="96.8"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.3"
          strokeWidth="1.6"
        />

        {/* Ground Shadow */}
        <ellipse
          cx="100"
          cy="142"
          rx="46"
          ry="6.5"
          style={{ fill: "var(--rc-night)" }}
          fillOpacity="0.35"
          filter="url(#rcPillBlb)"
        />

        {/* Animated Almond Pill Body */}
        <motion.g
          style={
            shouldReduceMotion
              ? undefined
              : {
                  x: pillX,
                  y: pillY,
                  rotate: pillRotate,
                  scale: pillScale,
                  transformOrigin: "100px 100px",
                }
          }
        >
          <rect
            x="47"
            y="69"
            width="106"
            height="62"
            rx="31"
            style={{ fill: "var(--rc-almond)" }}
          />
          <rect
            x="47"
            y="69"
            width="106"
            height="62"
            rx="31"
            fill="url(#rcPillPlb)"
            style={{ stroke: "var(--rc-deep)" }}
            strokeWidth="3"
          />
          <rect
            x="64"
            y="72.5"
            width="72"
            height="2.4"
            rx="1.2"
            fill="#FFFFFF"
            fillOpacity="0.5"
          />

          {/* Eyes + Catchlights (follow cursor + blink) */}
          <motion.g
            style={
              shouldReduceMotion
                ? undefined
                : {
                    x: eyeX,
                    y: eyeY,
                    scaleY: blinking ? 0.12 : 1,
                    transformOrigin: "109px 98.7px",
                  }
            }
          >
            <ellipse cx="95.8" cy="98.7" rx="7.2" ry="10.2" style={{ fill: "var(--rc-deep)" }} />
            <ellipse cx="123.3" cy="98.7" rx="7.2" ry="10.2" style={{ fill: "var(--rc-deep)" }} />
            <circle cx="97.9" cy="94.6" r="1.9" fill="#FFFFFF" />
            <circle cx="125.4" cy="94.6" r="1.9" fill="#FFFFFF" />
          </motion.g>
        </motion.g>
      </svg>
    </button>
  );
}
