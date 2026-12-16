"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { STUDIO_INFO } from "@/lib/studio-data";
import { PillButton } from "@/components/studio/motion-primitives";
import { prefersReducedMotion } from "@/lib/gsap";

/** Live studio clock in IST. */
function useIstClock() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Kolkata",
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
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
];

const ELSEWHERE = [
  { href: STUDIO_INFO.instagram, text: "Instagram" },
  { href: STUDIO_INFO.github, text: "GitHub" },
  { href: STUDIO_INFO.linkedin, text: "LinkedIn" },
  { href: STUDIO_INFO.portfolio, text: "DevarshKotak.com" },
];

/**
 * Mantissa footer: still, flat graphite tiles on obsidian, no shadows
 * (brand book). It uses the pearl mark on its own, with no neon, because
 * the neon point appears once per layout, in the header lockup.
 */
export function StudioFooter() {
  const time = useIstClock();
  const toTop = () => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });

  return (
    <footer className="bg-rc-night px-4 pb-6 pt-20 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 md:grid-cols-12 md:gap-5">
        <div className="flex flex-col justify-between gap-10 rounded-[22px] bg-rc-deep p-7 sm:p-9 md:col-span-7">
          <Image
            src="/mantissa/mantissa-mark-pearl.svg"
            alt={STUDIO_INFO.name}
            width={64}
            height={56}
            unoptimized
            className="h-14 w-auto"
          />
          <p className="max-w-md text-base leading-relaxed text-rc-blue-300">{STUDIO_INFO.tagline}</p>
        </div>

        <div className="flex flex-col justify-between gap-8 rounded-[22px] bg-rc-deep p-7 sm:p-9 md:col-span-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-rc-blue-300">Have a project in mind?</p>
            <a
              href={`mailto:${STUDIO_INFO.email}`}
              className="mt-3 inline-block break-all text-lg text-rc-paper underline decoration-rc-paper/25 underline-offset-4 transition-colors hover:decoration-rc-paper"
            >
              {STUDIO_INFO.email}
            </a>
          </div>
          <div>
            <PillButton href="/start" variant="almond">
              Start a project
            </PillButton>
          </div>
        </div>

        <nav aria-label="Footer" className="flex flex-col gap-3 rounded-[22px] bg-rc-deep p-7 text-sm text-rc-blue-300 sm:p-9 md:col-span-12 md:flex-row md:justify-between">
          <ul className="rc-dim flex flex-wrap gap-x-6">
            {LOOK.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={link}>
                  {l.text}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="rc-dim flex flex-wrap gap-x-6">
            {ELSEWHERE.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className={`${link} gap-1`}>
                  {l.text}
                  <span aria-hidden="true" className="rc-arrow">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="mx-auto mt-8 flex max-w-6xl flex-col items-start gap-3 font-mono text-[11px] uppercase tracking-[0.08em] text-rc-blue-300 md:flex-row md:items-center md:justify-between">
        <p>
          © 2026 {STUDIO_INFO.name}, founded by {STUDIO_INFO.founder}
        </p>
        <p suppressHydrationWarning className="tabular-nums">
          India, <span className="text-rc-paper">{time ?? "--:--"}</span> IST · {STUDIO_INFO.launchDate}
        </p>
        <button
          type="button"
          onClick={toTop}
          className="inline-flex min-h-11 items-center gap-1.5 uppercase transition-colors hover:text-rc-paper md:min-h-0"
        >
          Back to top <span aria-hidden="true">↑</span>
        </button>
      </div>
    </footer>
  );
}
