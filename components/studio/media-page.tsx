"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowsOut } from "@phosphor-icons/react";
import { CASE_STUDIES } from "@/lib/studio-data";
import { CAROUSELS, FILMS, POSTERS, REELS } from "@/lib/media-data";
import { MediaReelCard } from "@/components/studio/media-reel";
import { MediaCarouselStrip } from "@/components/studio/media-carousel";
import { CaseFilm } from "@/components/studio/case-film";
import { CloudField, HERO_CLOUDS, type CloudSpot } from "@/components/studio/cloud-field";
import { gsap, SplitText, useGSAP, RISE } from "@/lib/gsap";
import { afterTransition } from "@/lib/horizon";

const pad = (n: number) => String(n).padStart(2, "0");
const KICKER = "font-mono text-xs uppercase tracking-[0.18em]";

/** Panel colours for the posters, in turn. */
const PANELS = [
  { bg: "var(--rc-blue)", ink: "var(--rc-night)" },
  { bg: "var(--rc-almond)", ink: "var(--rc-night)" },
  { bg: "var(--rc-deep)", ink: "var(--rc-paper)" },
  { bg: "var(--rc-case-ri360)", ink: "var(--rc-paper)" },
];

/** Panel colours for the carousels, in turn. */
const CAROUSEL_PANELS = [
  { bg: "var(--rc-almond)", ink: "var(--rc-night)" },
  { bg: "var(--rc-blue)", ink: "var(--rc-night)" },
];

/** Small clouds peeking out from behind each carousel. */
const CAROUSEL_CLOUDS: CloudSpot[] = [
  { variant: 1, className: "left-[-4%] top-[2%] w-[24%] md:w-[11%]", delay: -1.2, depth: 0.6 },
  { variant: 0, className: "bottom-[2%] right-[-4%] w-[26%] md:w-[12%]", delay: -3.1, depth: 1 },
];

/** Clouds in the open colour around each poster, placed inside its panel. */
const POSTER_CLOUDS: CloudSpot[][] = [
  [
    { variant: 0, className: "left-[-9%] top-[5%] w-[30%] md:w-[26%]", delay: -0.5, depth: 0.6 },
    { variant: 2, className: "bottom-[3%] right-[-10%] w-[34%] md:w-[28%]", delay: -2.4, depth: 1 },
  ],
  [
    { variant: 2, className: "right-[-9%] top-[6%] w-[30%] md:w-[26%]", delay: -1.6, depth: 0.7 },
    { variant: 1, className: "bottom-[4%] left-[-9%] w-[30%] md:w-[24%]", delay: -3.8, depth: 1 },
  ],
];

/**
 * Media: films and posters from the studio, in the same poster layout as
 * the case studies.
 *  1. Colour hero: MEDIA set huge, and a film still that grows out of the
 *     top right corner to a framed size (never past sharp), with clouds.
 *  2. Dark band: what is on the page, with a jump list.
 *  3. Films, each in a cinema frame that plays on screen.
 *  3b. Reels, three phone-shaped frames that play on screen.
 *  4. Carousels, whole on a laptop and one swipe per slide on a phone.
 *  5. Posters, each on a colour panel with clouds around it, shown no
 *     bigger than its own size so it stays sharp.
 *  6. Case studies, one click away.
 * New films, carousels and posters are added in lib/media-data.ts.
 */
export function MediaPage() {
  const root = useRef<HTMLDivElement>(null);
  const hero = FILMS[0] ? { src: FILMS[0].poster, alt: `Still from ${FILMS[0].title}`, width: FILMS[0].width, height: FILMS[0].height } : POSTERS[0];
  const work = CASE_STUDIES[0];

  useGSAP(
    () => {
      const scope = root.current!;
      const motion = "(prefers-reduced-motion: no-preference)";

      // 1. Hero: the word rises in, the still pops into its corner and grows as you scroll.
      const mm = gsap.matchMedia(scope);
      mm.add({ motion, phone: "(max-width: 767px)" }, (ctx) => {
        if (!ctx.conditions?.motion) return;
        const name = SplitText.create(scope.querySelectorAll(".cp-name"), { type: "lines,chars", mask: "lines" });
        gsap.from(name.chars, { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.04, delay: 0.3 });
        gsap.from(".cp-kick > *", { opacity: 0, y: 12, duration: 0.8, stagger: 0.06, delay: 0.7 });
        gsap.fromTo(".cp-media-pop", { opacity: 0 }, { opacity: 1, duration: 0.9, ease: "power2.out", delay: 0.45 });
        gsap.from(".cp-media-inner", { scale: 1.35, duration: 1.4, ease: "expo.out", delay: 0.45 });

        const media = scope.querySelector<HTMLElement>(".cp-media");
        if (!media) return () => name.revert();
        const small = ctx.conditions.phone ? 0.5 : 0.3;
        const edge = ctx.conditions.phone ? 20 : 24;
        const startX = () => window.innerWidth - edge - (window.innerWidth + media.offsetWidth) / 2;
        const startY = () => window.innerHeight * (ctx.conditions!.phone ? 0.13 : 0.14) - (window.innerHeight - media.offsetHeight) / 2;
        gsap
          .timeline({ scrollTrigger: { trigger: scope.querySelector(".cp-hero"), start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true } })
          .fromTo(media, { scale: small, x: startX, y: startY, transformOrigin: "100% 0%", borderRadius: "2.5rem" }, { scale: 1, x: 0, y: 0, borderRadius: "1.25rem", ease: "none" }, 0)
          .fromTo(".cp-hero-cloud", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, ease: "none", stagger: 0.08, duration: 0.5 }, 0.35);
        return () => name.revert();
      });

      const later: gsap.MatchMedia[] = [];
      const task = (setup: () => void | (() => void)) => () => {
        const m = gsap.matchMedia(scope);
        m.add(motion, setup);
        later.push(m);
      };
      const rise = (target: string | Element, trigger: string | Element, start = "top 78%") => {
        const els = typeof target === "string" ? scope.querySelectorAll(target) : [target];
        const at = typeof trigger === "string" ? scope.querySelector(trigger) : trigger;
        const split = SplitText.create(els, { type: "lines", mask: "lines" });
        gsap.from(split.lines, { yPercent: 110, duration: 1, ease: "power3.out", stagger: 0.08, scrollTrigger: { trigger: at, start } });
        return split;
      };

      const cancel = afterTransition([
        // 2. Dark band.
        task(() => {
          const head = rise(".md-headline", ".md-intro");
          gsap.from(scope.querySelectorAll(".md-fade"), { opacity: 0, y: RISE.y, duration: RISE.duration, ease: RISE.ease, stagger: 0.08, scrollTrigger: { trigger: scope.querySelector(".md-intro"), start: "top 60%" } });
          return () => head.revert();
        }),
        // 3b. Reels rise in one after another.
        task(() => {
          gsap.from(scope.querySelectorAll(".md-reel"), { y: RISE.y * 2, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.12, scrollTrigger: { trigger: scope.querySelector("#reels"), start: "top 75%" } });
        }),
        // 4 and 5. Carousels and posters: the panel rises, the clouds drift in, the poster settles.
        task(() => {
          const splits = gsap.utils.toArray<HTMLElement>(scope.querySelectorAll(".md-poster")).map((el) => {
            const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 82%" } });
            tl.from(el.querySelector(".md-panel"), { y: RISE.y * 2, opacity: 0, duration: 1.1, ease: "expo.out" }, 0)
              .from(el.querySelector(".md-frame"), { scale: 0.86, duration: 1.3, ease: "expo.out" }, 0.1)
              .from(el.querySelectorAll(".md-cloud"), { opacity: 0, scale: 0.6, duration: 1.2, ease: "expo.out", stagger: 0.1 }, 0.25);
            return rise(el.querySelector(".md-poster-title")!, el, "top 70%");
          });
          return () => splits.forEach((s) => s.revert());
        }),
        // 6. Next band.
        task(() => {
          const s = rise(".md-next-name", ".md-next", "top 70%");
          gsap.fromTo(scope.querySelector(".md-next-img"), { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: scope.querySelector(".md-next"), start: "top bottom", end: "bottom top", scrub: true } });
          return () => s.revert();
        }),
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
      {/* 1. Colour hero */}
      <header className="cp-hero relative h-[200svh] bg-rc-blue text-rc-night motion-reduce:h-auto">
        <div className="sticky top-0 h-[100svh] overflow-clip motion-reduce:relative motion-reduce:h-auto motion-reduce:py-[16svh]">
          <CloudField className="cp-hero-cloud" spots={HERO_CLOUDS} />
          {hero && (
            <div className="absolute inset-0 flex items-center justify-center px-5 motion-reduce:relative motion-reduce:inset-auto sm:px-6">
              <div className="cp-media-pop relative">
                <div
                  className="cp-media relative overflow-clip rounded-[1.25rem] bg-rc-night shadow-[0_30px_60px_-30px_rgb(26_36_47/0.55)] will-change-transform"
                  style={{ aspectRatio: `${hero.width} / ${hero.height}`, width: `min(88vw, ${Math.min(hero.width, 960)}px, ${Math.round((hero.width / hero.height) * 70)}svh)` }}
                >
                  <div className="cp-media-inner absolute inset-0">
                    <Image src={hero.src} alt={hero.alt} fill priority quality={90} sizes="(min-width: 768px) 960px, 88vw" className="object-cover" />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="cp-ink absolute inset-x-0 top-0 z-20 flex h-[100svh] flex-col px-5 pb-[6svh] pt-28 motion-reduce:relative motion-reduce:h-auto motion-reduce:pb-12 sm:px-6">
          <div className="mt-auto">
            <p className={`cp-kick ${KICKER} flex flex-wrap gap-x-6 gap-y-1`}>
              <span>Films, reels, carousels and posters</span>
              <span className="tabular-nums">
                {pad(FILMS.length + REELS.length + CAROUSELS.length + POSTERS.length)} pieces
              </span>
            </p>
            <h1 className="cp-name mt-4 font-poster text-[30vw] md:text-[clamp(5rem,24vw,26rem)] uppercase leading-[0.82] tracking-[-0.01em]">Media</h1>
          </div>
        </div>
      </header>

      {/* 2. Dark band: what is here */}
      <section className="md-intro bg-rc-ink px-5 pb-28 pt-28 text-rc-paper sm:px-6 sm:pt-32">
        <p className={`${KICKER} text-rc-blue-300`}>From the studio</p>
        <h2 className="md-headline mt-6 max-w-[16ch] font-poster text-[clamp(2.75rem,6.6vw,8.5rem)] uppercase leading-[0.86] tracking-[-0.01em]">
          The work between the work
        </h2>
        <div className="mt-16 grid grid-cols-1 gap-x-6 gap-y-10 md:mt-24 md:grid-cols-8">
          <p className="md-fade max-w-[40ch] font-heading text-[clamp(1.25rem,1.7vw,1.7rem)] font-semibold leading-[1.3] tracking-[-0.02em] text-rc-almond md:col-span-4">
            Launch films, reels, Instagram carousels and posters made at RCintel, each one shown the way it was meant to be seen.
          </p>
          <nav aria-label="On this page" className="md-fade md:col-span-3 md:col-start-6">
            <ol className="border-t border-rc-paper/15">
              {[
                { href: "#films", label: "Films", count: FILMS.length },
                { href: "#reels", label: "Reels", count: REELS.length },
                { href: "#carousels", label: "Carousels", count: CAROUSELS.length },
                { href: "#posters", label: "Posters", count: POSTERS.length },
              ]
                .filter((l) => l.count > 0)
                .map((l, i) => (
                  <li key={l.href} className="border-b border-rc-paper/15">
                    <a href={l.href} className="group flex items-baseline justify-between gap-4 py-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue">
                      <span className="flex items-baseline gap-4">
                        <span className={`${KICKER} text-rc-blue-300`}>{pad(i + 1)}</span>
                        <span className="font-poster text-[clamp(1.75rem,2.4vw,2.75rem)] uppercase leading-none transition-colors group-hover:text-rc-almond">{l.label}</span>
                      </span>
                      <span className="text-sm tabular-nums text-rc-blue-300">{pad(l.count)}</span>
                    </a>
                  </li>
                ))}
            </ol>
          </nav>
        </div>
      </section>

      {/* 3. Films */}
      {FILMS.length > 0 && (
        <section id="films" aria-labelledby="md-films-title" className="scroll-mt-24 bg-rc-ink pb-24 text-rc-paper">
          <h2 id="md-films-title" className={`${KICKER} mb-6 px-5 text-rc-blue-300 sm:px-6`}>
            Films
          </h2>
          <div className="space-y-6">
            {FILMS.map((f, i) => (
              <CaseFilm key={f.src} film={f} variant={i === 0 ? "launch" : "campaign"} />
            ))}
          </div>
        </section>
      )}

      {/* 3b. Reels */}
      {REELS.length > 0 && (
        <section id="reels" aria-labelledby="md-reels-title" className="scroll-mt-24 bg-rc-ink pb-28 pt-8 text-rc-paper">
          <h2 id="md-reels-title" className={`${KICKER} mb-8 px-5 text-rc-blue-300 sm:px-6`}>
            Reels
          </h2>
          <div className="-mb-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:px-6 md:mx-auto md:grid md:max-w-[1180px] md:grid-cols-3 md:gap-8 md:overflow-visible md:pb-0 [&::-webkit-scrollbar]:hidden">
            {REELS.map((r, i) => (
              <MediaReelCard key={r.src} reel={r} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* 4. Carousels */}
      {CAROUSELS.length > 0 && (
        <section id="carousels" aria-labelledby="md-carousels-title" className="scroll-mt-24 px-2 pt-28 sm:px-4 sm:pt-32">
          <h2 id="md-carousels-title" className={`${KICKER} mb-6 px-3 text-rc-blue-700 sm:px-2`}>
            Carousels
          </h2>
          <ol className="space-y-16">
            {CAROUSELS.map((c, i) => {
              const panel = CAROUSEL_PANELS[i % CAROUSEL_PANELS.length];
              return (
                <li key={c.src} className="md-poster">
                  <figure>
                    <div className="md-panel relative flex items-center justify-center overflow-clip rounded-[1.5rem] px-5 py-[8svh] sm:px-10 md:py-[10svh]" style={{ backgroundColor: panel.bg, color: panel.ink }}>
                      <CloudField className="md-cloud" spots={CAROUSEL_CLOUDS} />
                      <div className="md-frame relative flex w-full justify-center">
                        <MediaCarouselStrip carousel={c} ink={panel.ink} />
                      </div>
                    </div>
                    <figcaption className="mt-5 grid grid-cols-[auto_1fr_auto] items-baseline gap-x-4 px-3 sm:px-2">
                      <span className={`${KICKER} tabular-nums text-rc-blue-700`}>{pad(i + 1)}</span>
                      <span>
                        <span className="md-poster-title block font-poster text-[clamp(1.9rem,2.6vw,3rem)] uppercase leading-[0.9]">{c.title}</span>
                        <span className="mt-2 block text-base leading-snug text-rc-deep">{c.caption}</span>
                      </span>
                      <span className="text-right text-sm tabular-nums text-rc-blue-700">
                        {pad(c.slides)} slides
                        <span className="block">{c.year}</span>
                      </span>
                    </figcaption>
                  </figure>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {/* 5. Posters */}
      {POSTERS.length > 0 && (
        <section id="posters" aria-labelledby="md-posters-title" className="scroll-mt-24 px-2 pb-28 pt-28 sm:px-4 sm:pt-32">
          <h2 id="md-posters-title" className={`${KICKER} mb-6 px-3 text-rc-blue-700 sm:px-2`}>
            Posters
          </h2>
          <ol className="grid grid-cols-1 gap-x-4 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
            {POSTERS.map((p, i) => {
              const panel = PANELS[i % PANELS.length];
              return (
                <li key={p.src} className="md-poster">
                  <figure>
                    <div className="md-panel relative flex items-center justify-center overflow-clip rounded-[1.5rem] px-6 py-[10svh] sm:px-10" style={{ backgroundColor: panel.bg, color: panel.ink }}>
                      <CloudField className="md-cloud" spots={POSTER_CLOUDS[i % POSTER_CLOUDS.length]} />
                      <a
                        href={p.src}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${p.title} full size`}
                        className="md-frame group relative block overflow-clip rounded-[0.75rem] shadow-[0_30px_60px_-30px_rgb(26_36_47/0.6)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
                        style={{ aspectRatio: `${p.width} / ${p.height}`, width: `min(100%, ${Math.min(p.width, 560)}px, ${Math.round((p.width / p.height) * 56)}svh)` }}
                      >
                        <Image src={p.src} alt={p.alt} fill quality={90} sizes="(min-width: 1024px) 420px, (min-width: 768px) 560px, 86vw" className="object-cover" />
                        <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-rc-night/70 text-rc-paper opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                          <ArrowsOut className="h-4 w-4" weight="bold" />
                        </span>
                      </a>
                    </div>
                    <figcaption className="mt-5 grid grid-cols-[auto_1fr_auto] items-baseline gap-x-4 px-3 sm:px-2">
                      <span className={`${KICKER} tabular-nums text-rc-blue-700`}>{pad(i + 1)}</span>
                      <span>
                        <span className="md-poster-title block font-poster text-[clamp(1.9rem,2.6vw,3rem)] uppercase leading-[0.9]">{p.title}</span>
                        <span className="mt-2 block text-base leading-snug text-rc-deep">{p.caption}</span>
                      </span>
                      <span className="text-sm tabular-nums text-rc-blue-700">{p.year}</span>
                    </figcaption>
                  </figure>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {/* 6. Case studies, one click away */}
      <Link
        href="/work"
        className="md-next group relative flex flex-col overflow-clip px-5 pb-10 pt-10 focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-current sm:px-6 md:min-h-[80svh]"
        style={{ backgroundColor: work.accent.bg, color: work.accent.ink }}
      >
        <div className={`${KICKER} flex items-start justify-between gap-6`}>
          <span>Up next</span>
          <span className="text-right">{pad(CASE_STUDIES.length)} projects</span>
        </div>
        <div className="mt-auto grid grid-cols-1 items-end gap-x-6 gap-y-10 pt-16 md:grid-cols-8">
          <div className="md:col-span-4">
            <h2 className="md-next-name font-poster text-[clamp(3.5rem,8.8vw,11rem)] uppercase leading-[0.8] tracking-[-0.01em]">Case studies</h2>
            <span className="mt-8 inline-flex items-center gap-2 text-sm font-medium">
              See the work
              <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.14,1,0.34,1)] group-hover:-translate-y-1 group-hover:translate-x-1" weight="bold" />
            </span>
          </div>
          {work.cover && (
            <figure className="relative aspect-[16/10] overflow-clip rounded-[1rem] md:col-span-4">
              <div className="md-next-img absolute inset-x-0 -inset-y-[6%] will-change-transform">
                <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.14,1,0.34,1)] group-hover:scale-[1.04]">
                  <Image src={work.cover.src} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover object-top" />
                </div>
              </div>
            </figure>
          )}
        </div>
      </Link>
    </div>
  );
}
