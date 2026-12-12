"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import type { CaseStudyCompare } from "@/lib/studio-data";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * Before / after slider. The "after" image sits underneath; the "before"
 * image is clipped to the left of the handle. A full-size, invisible range
 * input does the dragging, so pointer, touch and arrow keys all work natively
 * and screen readers get a labelled slider. With several pairs, tabs switch
 * between them (the handle keeps its position).
 */
export function CompareSlider({ items, below }: { items: CaseStudyCompare[]; below?: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [pos, setPos] = useState(50);
  const root = useRef<HTMLDivElement>(null);
  const hinted = useRef(false);
  const pair = items[index];

  // A one-time nudge when it scrolls into view, so it reads as draggable.
  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 70%",
      once: true,
      onEnter: () => {
        if (hinted.current) return;
        hinted.current = true;
        const o = { v: 50 };
        gsap
          .timeline()
          .to(o, { v: 32, duration: 0.6, ease: "power2.inOut", onUpdate: () => setPos(o.v) })
          .to(o, { v: 62, duration: 0.7, ease: "power2.inOut", onUpdate: () => setPos(o.v) })
          .to(o, { v: 50, duration: 0.5, ease: "power2.out", onUpdate: () => setPos(o.v) });
      },
    });
    return () => st.kill();
  }, []);

  const tall = pair.after.height > pair.after.width; // phone pairs
  // Never show a picture wider than it stays sharp: the smaller capture sets the cap.
  const sharpW = Math.min(880, pair.before.width, pair.after.width);

  return (
    <div ref={root}>
      {items.length > 1 && (
        <div role="tablist" aria-label="Compare" className="relative z-10 mb-6 flex flex-wrap justify-center gap-2">
          {items.map((it, i) => (
            <button
              key={it.label}
              type="button"
              role="tab"
              aria-selected={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                "rc-pressable cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue",
                i === index
                  ? "border-rc-almond bg-rc-almond text-rc-night"
                  : "border-rc-almond/20 text-rc-almond hover:border-rc-almond/50"
              )}
            >
              {it.label}
            </button>
          ))}
        </div>
      )}

      <div className="relative">
      {below}
      <div
        className={cn(
          "relative z-10 mx-auto select-none overflow-clip rounded-[1.25rem] bg-rc-deep ring-1 ring-rc-almond/12 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-4 has-[input:focus-visible]:outline-rc-blue",
          tall ? "aspect-[390/844] w-full max-w-xs" : "aspect-[16/10] w-full shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)]"
        )}
        style={tall ? undefined : { maxWidth: `${sharpW}px` }}
      >
        <Image src={pair.after.src} alt={pair.after.alt} fill quality={90} sizes={`(min-width: ${sharpW}px) ${sharpW}px, 100vw`} className="object-cover object-top" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Image src={pair.before.src} alt={pair.before.alt} fill quality={90} sizes={`(min-width: ${sharpW}px) ${sharpW}px, 100vw`} className="object-cover object-top" />
        </div>

        {/* Labels */}
        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-rc-night/80 px-3 py-1 text-xs text-rc-paper">
          {pair.beforeLabel}
        </span>
        <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-rc-night/80 px-3 py-1 text-xs text-rc-paper">
          {pair.afterLabel}
        </span>

        {/* Handle */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-rc-paper shadow-[0_0_0_1px_rgba(0,0,0,0.15)]" style={{ left: `${pos}%` }}>
          <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-rc-paper text-sm font-medium text-rc-night shadow-rc-preview">
            ↔
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={100}
          step={0.5}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label={`Compare ${pair.beforeLabel.toLowerCase()} and ${pair.afterLabel.toLowerCase()}: ${pair.label}`}
          className="rc-compare-input absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      </div>
    </div>
  );
}
