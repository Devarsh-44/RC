"use client";

import { useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "@phosphor-icons/react";
import { CASE_STUDIES, SERVICES } from "@/lib/studio-data";
import { ServiceArt, SERVICE_GROUND } from "@/components/studio/service-art";
import { StudyArt, STUDY_GROUND } from "@/components/studio/study-art";
import { ClosingCard } from "@/components/studio/home-sections";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { flood } from "@/lib/flood";

const pad = (n: number) => String(n).padStart(2, "0");

/** Each service in its own colour (same family as the /start cards). */
const TONES: Record<string, { bg: string; ink: string; soft: string }> = {
  brand: { bg: "var(--rc-almond)", ink: "var(--rc-night)", soft: "rgba(31,42,54,0.08)" },
  product: { bg: "var(--rc-blue)", ink: "var(--rc-night)", soft: "rgba(31,42,54,0.1)" },
  web: { bg: "var(--rc-case-portfolio)", ink: "var(--rc-paper)", soft: "rgba(243,238,229,0.14)" },
  systems: { bg: "var(--rc-night)", ink: "var(--rc-paper)", soft: "rgba(243,238,229,0.08)" },
  data: { bg: "var(--rc-case-ri360)", ink: "var(--rc-paper)", soft: "rgba(243,238,229,0.14)" },
};
const START_TYPE: Record<string, string> = { brand: "brand", product: "product", web: "website", systems: "system", data: "data" };

const PROCESS = [
  { title: "Brief", body: "A short call and a written brief: the problem, who it is for, and what done looks like.", tone: "var(--rc-almond)" },
  { title: "Shape", body: "Structure, flows and a direction in Figma, reviewed together before anything is polished.", tone: "var(--rc-blue)" },
  { title: "Build", body: "Design and production code from the same hands, shared as live previews as it grows.", tone: "var(--rc-case-portfolio)" },
  { title: "Launch", body: "Ship, hand over the files and the system, and stay close while it settles.", tone: "var(--rc-case-ri360)" },
];

/**
 * /services, light:
 *  1. Hero: the title rises; coloured pills jump to each service.
 *  2. One full-width card per service, in its colour, stacking as you
 *     scroll (each sinks back a little as the next slides over it). Real
 *     case studies sit inside and flood into their pages.
 *  3. How a project runs: four steps joined by a line that draws.
 *  4. Closing card.
 */
export function ServicesPage() {
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const title = SplitText.create(".sv-title", { type: "chars", mask: "chars" });
        gsap.from(title.chars, { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.03, delay: 0.15 });
        gsap.from(".sv-hero-fade", { opacity: 0, y: 18, duration: 0.9, ease: "expo.out", stagger: 0.06, delay: 0.5 });

        // Each card sinks back as the next one covers it.
        const cards = gsap.utils.toArray<HTMLElement>(".sv-card");
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (!next) return;
          gsap.to(card.querySelector(".sv-card-inner"), {
            scale: 0.92,
            yPercent: -3,
            filter: "brightness(0.82)",
            ease: "none",
            scrollTrigger: { trigger: next, start: "top bottom", end: "top 15%", scrub: true },
          });
        });

        gsap.from(".sv-step", { y: 50, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: ".sv-process", start: "top 75%" } });
        gsap.from(".sv-wire", { scaleX: 0, transformOrigin: "left center", duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: ".sv-process", start: "top 70%" } });

        return () => title.revert();
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <div ref={root}>
      {/* 1. Hero */}
      <header className="mx-auto max-w-6xl px-4 pb-16 pt-36 sm:px-6 sm:pt-44 lg:px-8">
        <h1 className="sv-title font-heading text-[clamp(4rem,14vw,12rem)] font-semibold leading-[0.85] tracking-[-0.065em] text-rc-night">Services</h1>
        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12">
          <p className="sv-hero-fade text-xl leading-relaxed text-rc-deep md:col-span-6">
            Five ways to work together, one person on all of them. Design and production code from the same hands, from the first sketch to the live product.
          </p>
          <nav aria-label="Services on this page" className="sv-hero-fade md:col-span-6 md:col-start-7">
            <ul className="flex flex-wrap gap-2 md:justify-end">
              {SERVICES.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue"
                    style={{ backgroundColor: TONES[s.id].bg, color: TONES[s.id].ink }}
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      {/* 2. Stacking service cards */}
      <ol className="px-2 sm:px-4">
        {SERVICES.map((s, i) => {
          const tone = TONES[s.id];
          const work = s.work.map((slug) => CASE_STUDIES.find((c) => c.slug === slug)).filter((c): c is (typeof CASE_STUDIES)[number] => !!c);
          return (
            <li key={s.id} id={s.id} className="sv-card sticky top-3 mb-6 scroll-mt-24 sm:top-4" style={{ zIndex: i + 1 }}>
              <article
                className="sv-card-inner origin-top overflow-clip rounded-[2rem] shadow-[0_-20px_60px_-30px_rgba(31,42,54,0.5)]"
                style={{ backgroundColor: tone.bg, color: tone.ink }}
              >
                <div className="mx-auto grid min-h-[min(92svh,820px)] max-w-6xl grid-cols-1 gap-10 px-6 py-14 sm:px-10 lg:grid-cols-12 lg:items-center lg:py-16">
                  <div className="lg:col-span-6">
                    <p className="text-sm tabular-nums opacity-70">
                      {pad(i + 1)} / {pad(SERVICES.length)}
                    </p>
                    <h2 className="mt-4 font-heading text-[clamp(2.75rem,6vw,5.5rem)] font-semibold leading-[0.92] tracking-[-0.06em]">{s.title}</h2>
                    <p className="mt-6 max-w-md text-xl leading-relaxed opacity-90">{s.line}</p>
                    <ul className="mt-6 flex flex-wrap gap-1.5">
                      {s.deliverables.map((d) => (
                        <li key={d} className="rounded-full px-3 py-1 text-sm" style={{ backgroundColor: tone.soft }}>
                          {d}
                        </li>
                      ))}
                    </ul>

                    {work.length > 0 && (
                      <div className="mt-10">
                        <p className="text-sm opacity-70">Seen in</p>
                        <ul className="mt-3 flex flex-wrap gap-3">
                          {work.map((c) => (
                            <li key={c.slug}>
                              <Link
                                href={`/work/${c.slug}`}
                                data-flood
                                onClick={(e) => {
                                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                                  e.preventDefault();
                                  flood(c.accent.bg, e.clientX, e.clientY, () => router.push(`/work/${c.slug}`));
                                }}
                                className="group flex items-center gap-3 rounded-2xl p-2 pr-4 transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                                style={{ backgroundColor: tone.soft }}
                              >
                                <span className="@container relative block h-12 w-16 overflow-clip rounded-xl" style={{ backgroundColor: STUDY_GROUND[c.slug] }}>
                                  <StudyArt study={c} />
                                </span>
                                <span className="text-sm font-medium">{c.shortTitle}</span>
                                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" weight="bold" />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <Link
                      href={`/start?type=${START_TYPE[s.id]}`}
                      className="group mt-10 inline-flex items-center gap-2 rounded-full py-1.5 pl-5 pr-1.5 text-sm font-medium transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                      style={{ backgroundColor: tone.ink, color: tone.bg }}
                    >
                      Start this project
                      <span className="flex h-8 w-8 items-center justify-center rounded-full" style={{ backgroundColor: tone.soft }}>
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" weight="bold" />
                      </span>
                    </Link>
                  </div>

                  <div className="lg:col-span-6">
                    <div
                      className="@container relative aspect-[4/3] w-full rotate-[1.5deg] overflow-clip rounded-[1.5rem] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.55)]"
                      style={{ backgroundColor: SERVICE_GROUND[s.id] }}
                    >
                      <ServiceArt id={s.id} />
                    </div>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ol>

      {/* 3. How a project runs */}
      <section aria-labelledby="sv-process-title" className="sv-process mx-auto max-w-6xl px-4 py-28 sm:px-6 sm:py-36 lg:px-8">
        <h2 id="sv-process-title" className="font-heading text-[clamp(2.5rem,6vw,5rem)] font-semibold leading-[0.95] tracking-[-0.055em] text-rc-night">
          How a project runs.
        </h2>
        <div className="relative mt-14">
          <div aria-hidden="true" className="sv-wire absolute left-[12.5%] right-[12.5%] top-6 hidden h-0.5 bg-rc-night/20 lg:block" />
          <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS.map((p, i) => (
              <li key={p.title} className="sv-step relative flex flex-col items-start lg:items-center lg:text-center">
                <span
                  className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full font-heading text-lg font-semibold tabular-nums ring-4 ring-rc-paper"
                  style={{ backgroundColor: p.tone, color: i >= 2 ? "var(--rc-paper)" : "var(--rc-night)" }}
                >
                  {i + 1}
                </span>
                <div className="mt-5 w-full rounded-[1.5rem] bg-rc-card p-6 text-left ring-1 ring-rc-night/6">
                  <h3 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-rc-night">{p.title}</h3>
                  <p className="mt-3 text-base leading-relaxed text-rc-deep">{p.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <ClosingCard />
    </div>
  );
}
