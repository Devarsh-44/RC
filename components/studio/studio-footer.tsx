"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { STUDIO_INFO } from "@/lib/studio-data";
import { ShiftLights } from "@/components/studio/motion-primitives";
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

const label = "font-mono text-[11px] uppercase tracking-[0.14em] text-rc-foil";
const link = "inline-flex min-h-11 items-center md:min-h-0 transition-colors hover:text-rc-paper";

const LOOK = [
  { href: "/work", text: "Case studies" },
  { href: "/services", text: "Services" },
  { href: "/about", text: "About" },
  { href: "/work/rcintel-brand-system", text: "Brand Kit v2.0" },
];

const ELSEWHERE = [
  { href: STUDIO_INFO.github, text: "GitHub" },
  { href: STUDIO_INFO.linkedin, text: "LinkedIn" },
  { href: STUDIO_INFO.portfolio, text: "DevarshKotak.com" },
];

export function StudioFooter() {
  const root = useRef<HTMLElement>(null);
  const time = useIstClock();

  // The big wordmark fades up into place as the footer comes into view.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".rc-foot-mark",
          { opacity: 0, y: 60 },
          { opacity: 1, y: 0, ease: "none", scrollTrigger: { trigger: ".rc-foot-mark", start: "top 98%", end: "top 55%", scrub: 0.6 } }
        );
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  const toTop = () => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });

  return (
    <footer ref={root} className="relative overflow-hidden border-t border-rc-almond/12 bg-rc-night px-4 pt-20 pb-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="col-span-2 flex flex-col items-start gap-4 md:col-span-1">
            <p className={label}>RCintel</p>
            <p className="max-w-xs text-sm leading-relaxed text-rc-blue-300">{STUDIO_INFO.tagline}</p>
            <ShiftLights />
          </div>

          <div className="space-y-3">
            <p className={label}>Say hello</p>
            <ul className="rc-dim text-sm text-rc-blue-300 md:space-y-2.5">
              <li>
                <a href={`mailto:${STUDIO_INFO.email}`} className="inline-flex min-h-11 items-center break-all text-rc-paper underline decoration-rc-blue/50 underline-offset-4 transition-colors hover:decoration-rc-almond md:min-h-0">
                  {STUDIO_INFO.email}
                </a>
              </li>
              <li>
                <Link href="/start" className={link}>
                  Start a project
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className={label}>Look around</p>
            <ul className="rc-dim text-sm text-rc-blue-300 md:space-y-2.5">
              {LOOK.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={link}>
                    {l.text}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <p className={label}>Elsewhere</p>
            <ul className="rc-dim text-sm text-rc-blue-300 md:space-y-2.5">
              {ELSEWHERE.map((l) => (
                <li key={l.href}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className={link}>
                    {l.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* The studio's name, set big across the full width. */}
        <div className="rc-foot-mark mt-16 sm:mt-20">
          <Image
            src="/brand/rcintel-horizontal-for-dark.svg"
            alt="RCintel Design Studio"
            width={2150}
            height={1000}
            sizes="(min-width: 768px) 768px, 100vw"
            className="h-auto w-full max-w-3xl select-none"
            draggable={false}
          />
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-rc-almond/10 pt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-rc-blue-300 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p className="flex items-center gap-2.5">
            <Image src="/brand/rcintel-badge.svg" alt="" width={22} height={22} className="h-5.5 w-5.5" />
            © 2026 {STUDIO_INFO.name}, founded by {STUDIO_INFO.founder}
          </p>
          <p suppressHydrationWarning className="tabular-nums">
            India, <span className="text-rc-almond">{time ?? "--:--:--"}</span> IST
          </p>
          <p className="text-rc-foil">{STUDIO_INFO.launchDate}</p>
          <button
            type="button"
            onClick={toTop}
            className="group inline-flex min-h-11 items-center gap-1.5 self-start uppercase transition-colors hover:text-rc-paper sm:min-h-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue"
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
