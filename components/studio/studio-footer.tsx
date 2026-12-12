"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { STUDIO_INFO } from "@/lib/studio-data";
import { PillButton } from "@/components/studio/motion-primitives";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/** Live studio clock with seconds, in IST. */
function useIstClock() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZone: "Asia/Kolkata",
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

const link = "inline-flex min-h-11 items-center transition-colors hover:text-rc-paper md:min-h-0";

const LOOK = [
  { href: "/work", text: "Case studies" },
  { href: "/media", text: "Media" },
  { href: "/services", text: "Services" },
  { href: "/about", text: "About" },
  { href: "/work/rcintel-brand-system", text: "Brand Kit v2.0" },
];

const ELSEWHERE = [
  { href: STUDIO_INFO.instagram, text: "Instagram" },
  { href: STUDIO_INFO.github, text: "GitHub" },
  { href: STUDIO_INFO.linkedin, text: "LinkedIn" },
  { href: STUDIO_INFO.portfolio, text: "DevarshKotak.com" },
];

/** A full shift-light strip in the studio colours, red at the limit. */
const LEDS = [
  ...Array(5).fill("var(--rc-foil)"),
  ...Array(5).fill("var(--color-rc-blue)"),
  ...Array(3).fill("var(--color-rc-almond)"),
  ...Array(2).fill("var(--color-rc-margin)"),
];

export function StudioFooter() {
  const root = useRef<HTMLElement>(null);
  const time = useIstClock();

  // The page lifts away to uncover the footer: its top edge comes up slanted
  // and flattens, while the content inside rises a little slower than the
  // scroll. Then the shift lights fill left to right like a car revving to
  // the limit, and the signature settles in at the centre.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const lift = { trigger: root.current, start: "top bottom", end: "top 30%", scrub: 0.6 };
        gsap.fromTo(
          root.current,
          { clipPath: "polygon(0% 120px, 34% 56px, 68% 96px, 100% 24px, 100% 100%, 0% 100%)" },
          { clipPath: "polygon(0% 0px, 34% 0px, 68% 0px, 100% 0px, 100% 100%, 0% 100%)", ease: "none", scrollTrigger: { ...lift } }
        );
        gsap.fromTo(".rc-foot-inner", { y: 90 }, { y: 0, ease: "none", scrollTrigger: { ...lift } });
        const tl = gsap.timeline({
          scrollTrigger: { trigger: ".rc-foot-rev", start: "top 92%", end: "top 45%", scrub: 0.6 },
        });
        tl.fromTo(".rc-led", { opacity: 0.12, scaleY: 0.6 }, { opacity: 1, scaleY: 1, stagger: 0.08, ease: "none", duration: 0.2 })
          .fromTo(".rc-foot-mark", { opacity: 0, y: 40, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, ease: "power2.out", duration: 0.6 }, "-=0.5");
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  const toTop = () => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });

  return (
    <footer ref={root} className="relative overflow-hidden border-t border-rc-almond/12 bg-rc-night px-4 pt-20 pb-6 text-center sm:px-6 sm:pt-24 lg:px-8">
      {/* A soft pool of light behind the signature. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-24 h-[420px] w-[720px] max-w-[140vw] -translate-x-1/2 rounded-full opacity-60 blur-3xl"
        style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--color-rc-blue) 22%, transparent), transparent)" }}
      />

      <div className="rc-foot-inner relative mx-auto flex max-w-4xl flex-col items-center">
        {/* The finish: lights fill, then the mark. */}
        <div className="rc-foot-rev flex flex-col items-center">
          <div aria-hidden="true" className="flex items-center gap-1.5 sm:gap-2">
            {LEDS.map((color, i) => (
              <span
                key={i}
                className="rc-led h-3 w-3.5 origin-bottom rounded-[3px] sm:h-3.5 sm:w-5"
                style={{ backgroundColor: color, boxShadow: `0 0 14px -2px ${color}` }}
              />
            ))}
          </div>
          <Image
            src="/brand/rcintel-signature-foil-for-dark.svg"
            alt="RCintel Design Studio"
            width={1360}
            height={1200}
            sizes="(min-width: 640px) 290px, 56vw"
            className="rc-foot-mark mt-8 h-auto w-[56vw] max-w-[290px] select-none"
            draggable={false}
          />
        </div>

        <p className="mt-6 max-w-md text-sm leading-relaxed text-rc-blue-300 sm:text-base">{STUDIO_INFO.tagline}</p>

        {/* The one thing we want people to do. */}
        <p className="mt-14 font-mono text-[11px] uppercase tracking-[0.14em] text-rc-foil">Have a project in mind?</p>
        <a
          href={`mailto:${STUDIO_INFO.email}`}
          className="group mt-3 inline-block break-all font-heading text-[clamp(1.5rem,5vw,3.25rem)] font-semibold leading-tight tracking-[-0.02em] text-rc-paper"
        >
          <span className="bg-[linear-gradient(var(--color-rc-almond),var(--color-rc-almond))] bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 ease-out group-hover:bg-[length:100%_2px] motion-reduce:transition-none">
            {STUDIO_INFO.email}
          </span>
        </a>
        <div className="mt-7">
          <PillButton href="/start" variant="almond">
            Start a project
          </PillButton>
        </div>

        {/* Where to go next, in two short centred rows. */}
        <nav aria-label="Footer" className="mt-16 flex flex-col items-center gap-3 text-sm text-rc-blue-300">
          <ul className="rc-dim flex flex-wrap items-center justify-center gap-x-6 md:gap-x-8">
            {LOOK.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={link}>
                  {l.text}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="rc-dim flex flex-wrap items-center justify-center gap-x-6 md:gap-x-8">
            {ELSEWHERE.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className={`${link} gap-1`}>
                  {l.text}
                  <span aria-hidden="true" className="rc-arrow text-rc-foil">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-14 flex w-full flex-col items-center gap-4 border-t border-rc-almond/10 pt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-rc-blue-300">
          <div className="flex flex-col items-center gap-3 md:flex-row md:flex-wrap md:justify-center md:gap-x-3">
            <p className="flex items-center gap-2.5">
              <Image src="/favicon.svg" alt="" width={22} height={22} unoptimized className="h-5.5 w-5.5" />
              © 2026 {STUDIO_INFO.name}, founded by {STUDIO_INFO.founder}
            </p>
            <span aria-hidden="true" className="hidden text-rc-almond/30 md:inline">•</span>
            <p suppressHydrationWarning className="tabular-nums">
              India, <span className="text-rc-almond">{time ?? "--:--:--"}</span> IST
            </p>
            <span aria-hidden="true" className="hidden text-rc-almond/30 md:inline">•</span>
            <p className="text-rc-foil">{STUDIO_INFO.launchDate}</p>
          </div>
          <button
            type="button"
            onClick={toTop}
            className="group inline-flex min-h-11 items-center gap-1.5 uppercase transition-colors hover:text-rc-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue md:min-h-0"
          >
            Back to top
            <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:-translate-y-0.5 motion-reduce:transition-none">
              ↑
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
