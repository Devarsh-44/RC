"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, SpeakerHigh, SpeakerSlash } from "@phosphor-icons/react";
import type { CaseStudyFilm } from "@/lib/studio-data";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Film grain: an SVG noise tile, animated in steps (see .cf-grain in CSS). */
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.55'/></svg>\")";

/**
 * A case-study film, presented like cinema.
 *
 *  - "launch": the frame starts small and letterboxed and opens to full
 *    width as you scroll in (bars pull away, corners square off).
 *  - "campaign": a widescreen frame with an ambient glow made from the film
 *    itself (a blurred copy behind it), so its light spills onto the page.
 *
 * Both play muted while on screen (never with reduced motion), with grain
 * and a vignette over the picture, and controls for sound, play/pause and
 * progress. The description below says what happens in the film.
 */
export function CaseFilm({ film, variant }: { film: CaseStudyFilm; variant: "launch" | "campaign" }) {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const glow = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [clock, setClock] = useState("0:00");
  const userPaused = useRef(false);

  // Play while on screen, pause when it leaves (unless the visitor paused it).
  useEffect(() => {
    const v = video.current;
    const el = root.current;
    if (!v || !el) return;
    const reduce = prefersReducedMotion();
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && e.intersectionRatio > 0.45) {
          if (!reduce && !userPaused.current) v.play().catch(() => {});
          glow.current?.play().catch(() => {});
        } else {
          v.pause();
          glow.current?.pause();
        }
      },
      { threshold: [0, 0.45, 0.8] }
    );
    io.observe(el);
    const onTime = () => {
      if (bar.current && v.duration) bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
      setClock(time(v.currentTime));
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    return () => {
      io.disconnect();
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
    };
  }, []);

  // Scroll-in: the launch frame opens from letterboxed to full width.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = { trigger: root.current, start: "top 85%", end: "center 55%", scrub: 0.6 };
        if (variant === "launch") {
          gsap.fromTo(".cf-frame", { scale: 0.78, borderRadius: "2.5rem" }, { scale: 1, borderRadius: "1rem", ease: "power2.out", scrollTrigger: st });
          gsap.fromTo(".cf-bar", { scaleY: 1 }, { scaleY: 0, ease: "power2.inOut", scrollTrigger: st });
        } else {
          gsap.fromTo(".cf-frame", { yPercent: 12, opacity: 0.4 }, { yPercent: 0, opacity: 1, ease: "power2.out", scrollTrigger: st });
          gsap.fromTo(".cf-glow", { opacity: 0 }, { opacity: 0.6, ease: "none", scrollTrigger: st });
        }
        gsap.from(".cf-title > *", { yPercent: 100, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: root.current, start: "top 75%" } });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  const togglePlay = () => {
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
  const withSound = () => {
    const v = video.current;
    if (!v) return;
    if (muted) {
      v.currentTime = 0;
      v.muted = false;
      setMuted(false);
      userPaused.current = false;
      v.play().catch(() => {});
    } else {
      v.muted = true;
      setMuted(true);
    }
  };

  const wide = variant === "campaign";

  return (
    <section
      ref={root}
      aria-label={`${film.kicker}: ${film.title}`}
      className={cn("relative mx-2 overflow-clip rounded-[2rem] bg-black px-4 text-rc-paper sm:mx-4 sm:px-8", wide ? "py-24 sm:py-32" : "py-20 sm:py-28")}
    >
      {/* Ambient light from the film itself (campaign) */}
      {wide && (
        <video
          ref={glow}
          aria-hidden="true"
          tabIndex={-1}
          src={film.src}
          muted
          loop
          playsInline
          preload="metadata"
          className="cf-glow pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover opacity-0 blur-[80px] saturate-150"
        />
      )}
      {/* Keeps the glow a tint, never a flood: text stays readable in bright scenes */}
      {wide && <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black/65" />}

      <div className="relative mx-auto max-w-6xl">
        <div className="cf-title flex flex-col gap-2 overflow-clip pb-[0.2em] sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-rc-foil">{film.kicker}</p>
            <h2 className="mt-2 pb-[0.08em] font-heading text-[clamp(2.5rem,6vw,5rem)] font-semibold leading-[0.95] tracking-[-0.055em]">{film.title}</h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-rc-paper/60">{film.caption}</p>
        </div>

        <div
          className={cn("cf-frame relative mt-10 overflow-clip rounded-[1rem] bg-black shadow-[0_60px_120px_-40px_rgba(0,0,0,0.9)] ring-1 ring-white/10", wide ? "aspect-[21/9]" : "aspect-video")}
        >
          <video
            ref={video}
            src={film.src}
            poster={film.poster}
            muted
            loop
            playsInline
            preload="metadata"
            aria-describedby={`cf-desc-${variant}`}
            className="absolute inset-0 h-full w-full object-cover"
            onClick={togglePlay}
          />

          {/* Grain and vignette, the cinema finish */}
          <div aria-hidden="true" className="cf-grain pointer-events-none absolute -inset-[50%] opacity-[0.09] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.55)_100%)]" />

          {/* Letterbox bars that pull away (launch) */}
          {!wide && (
            <>
              <span aria-hidden="true" className="cf-bar pointer-events-none absolute inset-x-0 top-0 h-[13%] origin-top bg-black" />
              <span aria-hidden="true" className="cf-bar pointer-events-none absolute inset-x-0 bottom-0 h-[13%] origin-bottom bg-black" />
            </>
          )}

          {/* Controls */}
          <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/70 to-transparent px-4 pb-4 pt-12 sm:px-6">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? "Pause" : "Play"}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/12 backdrop-blur-md transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {playing ? <Pause className="h-4 w-4" weight="fill" /> : <Play className="h-4 w-4" weight="fill" />}
            </button>
            <button
              type="button"
              onClick={withSound}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-white px-4 text-sm font-medium text-black transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {muted ? <SpeakerHigh className="h-4 w-4" weight="fill" /> : <SpeakerSlash className="h-4 w-4" weight="fill" />}
              {muted ? "Watch with sound" : "Mute"}
            </button>
            <span className="relative ml-2 h-0.5 flex-1 overflow-hidden rounded-full bg-white/20" aria-hidden="true">
              <span ref={bar} className="absolute inset-0 origin-left scale-x-0 bg-[var(--rc-case-ri360)]" />
            </span>
            <span className="font-mono text-xs tabular-nums text-white/70" aria-hidden="true">
              {clock}
            </span>
          </div>
        </div>

        <p id={`cf-desc-${variant}`} className="mt-5 max-w-3xl text-sm leading-relaxed text-rc-paper/55">
          {film.description}
        </p>
      </div>
    </section>
  );
}
