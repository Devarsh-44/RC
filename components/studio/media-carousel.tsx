"use client";

import { useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import type { MediaCarousel } from "@/lib/media-data";

/**
 * One carousel strip, every carousel at the same width so they line up.
 * On a laptop the whole strip shows at once, so the
 * shapes that run across slides read as one piece. On a phone it swipes one
 * slide at a time, like on Instagram, with dots to show where you are.
 */
export function MediaCarouselStrip({ carousel: c, ink }: { carousel: MediaCarousel; ink: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);

  const onScroll = () => {
    const el = track.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    setAt(Math.round((el.scrollLeft / (el.scrollWidth - el.clientWidth)) * (c.slides - 1)));
  };

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: (el.scrollWidth / c.slides) * i, behavior: "smooth" });
  };

  return (
    <div className="w-full max-w-[1200px]">
      <div
        ref={track}
        onScroll={onScroll}
        tabIndex={0}
        role="region"
        aria-label={`${c.title}, ${c.slides} slides. Scroll sideways to see each slide.`}
        className="snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-[0.75rem] shadow-[0_30px_60px_-30px_rgb(26_36_47/0.6)] [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current md:overflow-visible md:snap-none [&::-webkit-scrollbar]:hidden"
      >
        <div
          className="relative w-[calc(var(--slides)*100%)] md:w-full"
          style={{ "--slides": c.slides, aspectRatio: `${c.width} / ${c.height}` } as CSSProperties}
        >
          <Image src={c.src} alt={c.alt} fill sizes={`(min-width: 768px) min(1200px, 90vw), ${c.slides * 90}vw`} className="rounded-[0.75rem] object-cover" />
          <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${c.slides}, 1fr)` }} aria-hidden>
            {Array.from({ length: c.slides }, (_, i) => (
              <span key={i} className="snap-start" />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center gap-2 md:hidden" style={{ color: ink }}>
        {Array.from({ length: c.slides }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => go(i)}
            aria-label={`Slide ${i + 1} of ${c.slides}`}
            aria-current={i === at}
            className="flex h-6 w-6 items-center justify-center"
          >
            <span className={`block h-2 rounded-full bg-current transition-all duration-300 ${i === at ? "w-6 opacity-100" : "w-2 opacity-40"}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
