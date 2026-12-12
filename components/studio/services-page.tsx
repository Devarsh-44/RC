"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "@phosphor-icons/react";
import { CASE_STUDIES, SERVICES } from "@/lib/studio-data";
import { CloudField, type CloudSpot } from "@/components/studio/cloud-field";
import { EVERY_PROJECT, PRICE, PROCESS, SERVICE_SHOT, START_LABEL, START_TYPE, StartButton } from "@/components/studio/services-editorial";
import { gsap, SplitText, useGSAP, RISE } from "@/lib/gsap";
import { afterTransition } from "@/lib/horizon";

const pad = (n: number) => String(n).padStart(2, "0");
const KICKER = "font-mono text-xs uppercase tracking-[0.18em]";
const LABEL = "font-mono text-[0.6875rem] uppercase tracking-[0.18em] opacity-70";

/** One brand colour per service, the same family as the case study bands. */
const BAND: Record<string, { bg: string; ink: string }> = {
  brand: { bg: "var(--rc-case-brand)", ink: "var(--rc-night)" },
  product: { bg: "var(--rc-case-tessra)", ink: "var(--rc-paper)" },
  web: { bg: "var(--rc-case-portfolio)", ink: "var(--rc-paper)" },
  systems: { bg: "var(--rc-blue)", ink: "var(--rc-night)" },
  data: { bg: "var(--rc-case-ri360)", ink: "var(--rc-paper)" },
};

/** Clouds in the hero's open space. */
const HERO_SPOTS: CloudSpot[] = [
  { variant: 0, className: "right-[-12%] top-[18%] w-[46vw] md:right-[4%] md:top-[14%] md:w-[20vw]", delay: -0.8, depth: 0.7 },
  { variant: 1, className: "hidden md:block right-[26%] top-[34%] w-[9vw]", delay: -3.2, depth: 0.4 },
];

/** Clouds around each service's picture, alternating sides. */
const PIC_SPOTS: CloudSpot[][] = [
  [
    { variant: 2, className: "left-[-10%] top-[-8%] w-[34%]", delay: -1.2, depth: 0.8 },
    { variant: 1, className: "bottom-[-6%] right-[-8%] w-[24%]", delay: -4, depth: 0.5 },
  ],
  [
    { variant: 0, className: "right-[-10%] top-[-8%] w-[34%]", delay: -2.6, depth: 0.8 },
    { variant: 1, className: "bottom-[-6%] left-[-8%] w-[24%]", delay: -0.4, depth: 0.5 },
  ],
];

/**
 * Services, in the same poster style as Case studies and Media.
 *  1. Dark hero: SERVICES set huge, with a numbered list of the five
 *     services and their starting prices that jumps to each one.
 *  2. One colour band per service, every one with the same parts in the
 *     same order so they are easy to compare: the name huge, the one-line
 *     summary, who it is for, what you end up with, the starting price and
 *     a way to start; beside it a real project picture with clouds, what you
 *     get, and the case studies where it was used.
 *  3. How a project runs, and what every project includes.
 *  4. A closing call to start.
 */
export function ServicesPage() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const scope = root.current!;
      const motion = "(prefers-reduced-motion: no-preference)";

      const mm = gsap.matchMedia(scope);
      mm.add(motion, () => {
        const title = SplitText.create(scope.querySelectorAll(".sp-title"), { type: "lines,chars", mask: "lines" });
        gsap.from(title.chars, { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.03, delay: 0.3 });
        gsap.from(scope.querySelectorAll(".sp-kick > *, .sp-lede"), { opacity: 0, y: 12, duration: 0.8, stagger: 0.06, delay: 0.6 });
        gsap.from(scope.querySelectorAll(".sp-row"), { opacity: 0, y: 18, duration: 0.8, ease: "power3.out", stagger: 0.05, delay: 0.8 });
        gsap.from(scope.querySelectorAll(".sp-hero-cloud"), { opacity: 0, scale: 0.6, duration: 1.4, ease: "expo.out", stagger: 0.12, delay: 0.7 });
        return () => title.revert();
      });

      const later: gsap.MatchMedia[] = [];
      const cancel = afterTransition([
        () => {
          const m = gsap.matchMedia(scope);
          m.add(motion, () => {
            const splits = gsap.utils.toArray<HTMLElement>(scope.querySelectorAll(".sp-band")).map((band) => {
              gsap.from(band.querySelectorAll(".sp-meta > *"), { opacity: 0, y: 12, duration: 0.8, stagger: 0.06, scrollTrigger: { trigger: band, start: "top 75%" } });
              const split = SplitText.create(band.querySelector(".sp-name"), { type: "lines", mask: "lines" });
              gsap.from(split.lines, { yPercent: 110, duration: 1, ease: "power3.out", stagger: 0.08, scrollTrigger: { trigger: band, start: "top 65%" } });
              gsap.fromTo(band.querySelector(".sp-frame"), { scale: 0.86 }, { scale: 1, ease: "none", scrollTrigger: { trigger: band, start: "top bottom", end: "top 20%", scrub: true } });
              gsap.fromTo(band.querySelector(".sp-img"), { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: band, start: "top bottom", end: "bottom top", scrub: true } });
              gsap.from(band.querySelectorAll(".sp-cloud"), { opacity: 0, scale: 0.6, duration: 1.2, ease: "expo.out", stagger: 0.12, scrollTrigger: { trigger: band, start: "top 55%" } });
              gsap.from(band.querySelectorAll(".sp-in"), { opacity: 0, y: RISE.y, duration: RISE.duration, ease: RISE.ease, stagger: 0.06, scrollTrigger: { trigger: band, start: "top 55%" } });
              band.querySelectorAll<HTMLElement>(".sp-get").forEach((row) =>
                gsap.from(row, { opacity: 0, y: 16, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: row, start: "top 90%" } })
              );
              return split;
            });
            gsap.utils.toArray<HTMLElement>(scope.querySelectorAll(".sp-reveal")).forEach((sec) =>
              gsap.from(sec.querySelectorAll(".sp-up"), { opacity: 0, y: RISE.y, duration: RISE.duration, ease: RISE.ease, stagger: 0.07, scrollTrigger: { trigger: sec, start: "top 78%" } })
            );
            return () => splits.forEach((s) => s.revert());
          });
          later.push(m);
        },
      ]);

      return () => {
        cancel();
        later.forEach((m) => m.revert());
        mm.revert();
      };
    },
    { scope: root }
  );

  return (
    <div ref={root} className="bg-rc-paper text-rc-night">
      {/* 1. Dark hero */}
      <header className="relative overflow-clip bg-rc-ink px-5 pb-16 pt-32 text-rc-paper sm:px-6 sm:pt-40">
        <CloudField className="sp-hero-cloud" spots={HERO_SPOTS} />
        <div className="relative">
          <p className={`sp-kick ${KICKER} flex flex-wrap gap-x-6 gap-y-1 text-rc-blue-300`}>
            <span>What I do</span>
            <span className="tabular-nums">{pad(SERVICES.length)} services</span>
          </p>
          <h1 className="sp-title mt-5 font-poster text-[clamp(4.5rem,15vw,17rem)] uppercase leading-[0.82] tracking-[-0.01em]">Services</h1>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-8 md:items-end">
            <p className="sp-lede max-w-[44ch] text-[1.0625rem] leading-[1.6] text-rc-paper/75 md:col-span-5">
              Brand, product, web, systems and data, designed and built by one person. Every project starts with a written brief and a fixed price, agreed before any work begins.
            </p>
            <div className="sp-lede md:col-span-3 md:justify-self-end">
              <StartButton href="/start">Start a project</StartButton>
            </div>
          </div>

          <nav aria-label="Services" className="mt-16 md:mt-24">
            <ol className="border-t border-rc-paper/15">
              {SERVICES.map((s, i) => (
                <li key={s.id} className="sp-row border-b border-rc-paper/15">
                  <a
                    href={`#${s.id}`}
                    className="group grid grid-cols-[auto_1fr_auto] items-baseline gap-x-4 py-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue md:grid-cols-8 md:gap-x-6"
                  >
                    <span className={`${KICKER} tabular-nums text-rc-blue-300 md:col-span-1`}>{pad(i + 1)}</span>
                    <span className="font-poster text-[clamp(1.6rem,2.6vw,3rem)] uppercase leading-none transition-colors group-hover:text-rc-almond md:col-span-3">{s.title}</span>
                    <span className="hidden text-sm text-rc-blue-300 md:col-span-3 md:block">{s.line}</span>
                    <span className="flex items-center justify-end gap-3 text-sm tabular-nums text-rc-almond md:col-span-1">
                      <span className="whitespace-nowrap">From {PRICE[s.id].from}</span>
                      <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" weight="bold" />
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </header>

      {/* 2. One colour band per service */}
      <ol>
        {SERVICES.map((s, i) => {
          const band = BAND[s.id];
          const price = PRICE[s.id];
          const shot = SERVICE_SHOT[s.id];
          const work = s.work.map((slug) => CASE_STUDIES.find((c) => c.slug === slug)).filter((c): c is (typeof CASE_STUDIES)[number] => !!c);
          return (
            <li key={s.id} id={s.id} aria-labelledby={`sp-${s.id}`} className="sp-band relative scroll-mt-0 overflow-clip px-5 pb-20 pt-24 sm:px-6 md:pb-28" style={{ backgroundColor: band.bg, color: band.ink }}>
              <div className={`sp-meta ${KICKER} flex items-start justify-between gap-6`}>
                <span className="tabular-nums">
                  {pad(i + 1)} / {pad(SERVICES.length)}
                </span>
                <span className="text-center">Service</span>
                <span className="tabular-nums">From {price.from}</span>
              </div>

              <h2 id={`sp-${s.id}`} className="sp-name mt-10 max-w-[12ch] font-poster text-[clamp(3.25rem,9vw,10rem)] uppercase leading-[0.82] tracking-[-0.01em] [overflow-wrap:anywhere]">
                {s.title}
              </h2>

              <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-14 md:mt-16 lg:grid-cols-12">
                {/* Left: the plain-language summary, who it suits, the result and the price */}
                <div className="space-y-10 lg:col-span-5">
                  <p className="sp-in max-w-[30ch] text-[clamp(1.375rem,2vw,1.875rem)] font-semibold leading-[1.2] tracking-[-0.02em]">{s.line}</p>

                  <div className="sp-in">
                    <h3 className={LABEL}>Good for</h3>
                    <ul className="mt-4 space-y-3">
                      {s.goodFor.map((g) => (
                        <li key={g} className="flex gap-3 text-base leading-snug">
                          <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-70" />
                          {g}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="sp-in">
                    <h3 className={LABEL}>What you end up with</h3>
                    <p className="mt-3 max-w-[36ch] text-lg leading-snug">{s.outcome}</p>
                  </div>

                  <div className="sp-in rounded-[1.25rem] border border-current/20 p-6">
                    <h3 className={LABEL}>Starting price</h3>
                    <p className="mt-2 font-poster text-[clamp(3rem,5vw,4.5rem)] leading-none tabular-nums">{price.from}</p>
                    <p className="mt-3 text-sm leading-relaxed opacity-80">
                      {price.note ? `Or ${price.note.replace(/^or /, "")}. ` : ""}In US dollars. You get a written brief and a fixed price before any work begins.
                    </p>
                    <Link
                      href={`/start?type=${START_TYPE[s.id]}`}
                      className="group mt-6 inline-flex items-center gap-2 rounded-full py-1.5 pl-5 pr-1.5 text-sm font-medium transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                      style={{ backgroundColor: band.ink, color: band.bg }}
                    >
                      {START_LABEL[s.id] ?? "Start a project"}
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-current/15">
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" weight="bold" style={{ color: band.bg }} />
                      </span>
                    </Link>
                  </div>
                </div>

                {/* Right: a real project, what you get, and where it was used */}
                <div className="lg:col-span-7">
                  <div className="relative">
                    <CloudField className="sp-cloud" spots={PIC_SPOTS[i % PIC_SPOTS.length]} />
                    <div className="sp-frame relative z-10 aspect-[16/10] overflow-clip rounded-[1.25rem] bg-rc-night shadow-[0_30px_60px_-30px_rgb(26_36_47/0.55)] will-change-transform">
                      <div className="sp-img absolute inset-x-0 -inset-y-[5%] will-change-transform">
                        <Image src={shot.src} alt={shot.alt} fill quality={85} sizes="(min-width: 1024px) 760px, 92vw" className="object-cover object-top" />
                      </div>
                    </div>
                  </div>

                  <div className="mt-12">
                    <h3 className={LABEL}>What you get</h3>
                    <ol className="mt-4 border-t border-current/20">
                      {s.includes.map((inc, j) => (
                        <li key={inc.title} className="sp-get grid grid-cols-[2.25rem_1fr] gap-x-3 border-b border-current/20 py-4 sm:grid-cols-[2.5rem_14rem_1fr] sm:gap-x-6">
                          <span className="font-mono text-xs tabular-nums opacity-70 sm:pt-1">{pad(j + 1)}</span>
                          <span className="text-base font-semibold leading-snug">{inc.title}</span>
                          <span className="col-start-2 mt-1 text-[0.9375rem] leading-relaxed opacity-80 sm:col-start-3 sm:mt-0">{inc.detail}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {work.length > 0 && (
                    <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-3">
                      <span className={LABEL}>Seen in</span>
                      {work.map((c) => (
                        <Link
                          key={c.slug}
                          href={`/work/${c.slug}`}
                          className="group inline-flex items-center gap-1.5 rounded-full border border-current/25 px-3.5 py-1.5 text-sm transition-colors hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                        >
                          {c.shortTitle.replace(/\s*\(.*\)\s*$/, "")}
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" weight="bold" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {/* 3. How a project runs, and what every project includes */}
      <section aria-labelledby="sp-process-title" className="sp-reveal bg-rc-ink px-5 pb-28 pt-28 text-rc-paper sm:px-6">
        <p className={`sp-up ${KICKER} text-rc-blue-300`}>Every project</p>
        <h2 id="sp-process-title" className="sp-up mt-5 font-poster text-[clamp(3.25rem,9vw,9.5rem)] uppercase leading-[0.82] tracking-[-0.01em]">
          How it runs
        </h2>
        <ol className="mt-14 grid grid-cols-1 gap-px overflow-clip rounded-[1.5rem] bg-rc-paper/10 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS.map((p, i) => (
            <li key={p.title} className="sp-up bg-rc-ink p-6 sm:p-8">
              <span className="font-mono text-xs tabular-nums text-rc-foil">{pad(i + 1)}</span>
              <h3 className="mt-6 font-poster text-[clamp(2rem,3vw,3rem)] uppercase leading-none">{p.title}</h3>
              <p className="mt-4 text-[0.9375rem] leading-relaxed text-rc-paper/70">{p.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-20 grid grid-cols-1 gap-10 md:grid-cols-8">
          <h3 className="sp-up font-poster text-[clamp(2rem,3.6vw,3.75rem)] uppercase leading-[0.9] md:col-span-3">Included every time</h3>
          <ul className="border-t border-rc-paper/15 md:col-span-5">
            {EVERY_PROJECT.map((e) => (
              <li key={e.title} className="sp-up grid grid-cols-1 gap-1 border-b border-rc-paper/15 py-4 sm:grid-cols-[15rem_1fr] sm:gap-6">
                <span className="font-semibold">{e.title}</span>
                <span className="text-[0.9375rem] leading-relaxed text-rc-paper/70">{e.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. Start */}
      <section className="sp-reveal px-5 pb-28 pt-28 sm:px-6">
        <p className={`sp-up ${KICKER} text-rc-blue-700`}>Not sure which one?</p>
        <h2 className="sp-up mt-5 max-w-[14ch] font-poster text-[clamp(2.75rem,6vw,7.5rem)] uppercase leading-[0.86]">Tell me what you are making</h2>
        <p className="sp-up mt-6 max-w-[52ch] text-[1.125rem] leading-[1.6] text-rc-deep">Four short questions, and I will come back with what it needs and a fixed price.</p>
        <div className="sp-up mt-8">
          <Link
            href="/start"
            className="rc-pressable inline-flex h-11 items-center gap-2 rounded-full bg-rc-night px-6 text-sm font-medium text-rc-paper hover:bg-rc-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue"
          >
            Start a project
            <ArrowUpRight className="h-4 w-4" weight="bold" />
          </Link>
        </div>
      </section>
    </div>
  );
}
