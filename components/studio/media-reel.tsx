"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Pause, Play, SpeakerHigh, SpeakerSlash } from "@phosphor-icons/react";
import type { MediaReel } from "@/lib/media-data";
import { prefersReducedMotion } from "@/lib/gsap";

/**
 * One vertical reel in a phone-shaped frame. It plays muted and loops while
 * it is on screen (never with reduced motion), with buttons to pause and to
 * turn the sound on. Its description is always there for screen readers.
 */
export function MediaReelCard({ reel: r, index }: { reel: MediaReel; index: number }) {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const descId = useId();

  useEffect(() => {
    const v = video.current;
    const el = root.current;
    if (!v || !el) return;
    const reduce = prefersReducedMotion();
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && e.intersectionRatio > 0.6) {
          if (!reduce && !userPaused.current) v.play().catch(() => {});
        } else {
          v.pause();
        }
      },
      { threshold: [0, 0.6, 0.9] }
    );
    io.observe(el);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    return () => {
      io.disconnect();
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
    };
  }, []);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      v.play().catch(() => {});
    } else {
      userPaused.current = true;
      v.pause();
    }
  };

  const sound = () => {
    const v = video.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted && v.paused) {
      userPaused.current = false;
      v.play().catch(() => {});
    }
  };

  return (
    <figure ref={root} className="md-reel w-[min(78vw,340px)] shrink-0 snap-center md:w-auto">
      <div className="md-reel-frame relative overflow-clip rounded-[1.75rem] bg-rc-night shadow-[0_30px_60px_-30px_rgb(0_0_0/0.7)] ring-1 ring-rc-paper/10" style={{ aspectRatio: `${r.width} / ${r.height}` }}>
        <video
          ref={video}
          src={r.src}
          poster={r.poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-describedby={descId}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-3">
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? `Pause ${r.title}` : `Play ${r.title}`}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-rc-night/70 text-rc-paper backdrop-blur-sm transition-colors hover:bg-rc-night focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-paper"
          >
            {playing ? <Pause className="h-4 w-4" weight="fill" /> : <Play className="h-4 w-4" weight="fill" />}
          </button>
          <button
            type="button"
            onClick={sound}
            aria-pressed={!muted}
            aria-label={muted ? `Turn sound on for ${r.title}` : `Turn sound off for ${r.title}`}
            className="flex h-10 items-center gap-2 rounded-full bg-rc-night/70 px-4 text-xs font-medium text-rc-paper backdrop-blur-sm transition-colors hover:bg-rc-night focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-paper"
          >
            {muted ? <SpeakerSlash className="h-4 w-4" weight="bold" /> : <SpeakerHigh className="h-4 w-4" weight="bold" />}
            {muted ? "Sound on" : "Sound off"}
          </button>
        </div>
      </div>
      <figcaption className="mt-5 grid grid-cols-[auto_1fr_auto] items-baseline gap-x-3">
        <span className="font-mono text-xs uppercase tabular-nums tracking-[0.18em] text-rc-blue-300">{String(index + 1).padStart(2, "0")}</span>
        <span>
          <span className="block font-poster text-[clamp(1.6rem,2.2vw,2.4rem)] uppercase leading-[0.9]">{r.title}</span>
          <span className="mt-2 block text-sm leading-snug text-rc-almond">{r.caption}</span>
          <span id={descId} className="sr-only">
            {r.description}
          </span>
        </span>
        <span className="text-sm tabular-nums text-rc-blue-300">{r.length}</span>
      </figcaption>
    </figure>
  );
}
