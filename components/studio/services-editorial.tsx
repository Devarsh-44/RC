"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Plus } from "@phosphor-icons/react";
import { CASE_STUDIES, SERVICES } from "@/lib/studio-data";
import { gsap, ScrollTrigger, SplitText, useGSAP, RISE } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/** Real captures, in greyscale until they come into focus. */
const SHOT = {
  brandStudio: { src: "/work/rcintel-brand-system/screen-studio.webp", alt: "RCintel studio holding page" },
  safal: { src: "/work/safal-vidyalaya/cover.webp", alt: "Safal Vidyalaya home page" },
  ri360: { src: "/work/ri360/cover.webp", alt: "RI360 overview page" },
  brand: { src: "/work/rcintel-brand-system/cover.webp", alt: "RCintel brand case study" },
  portfolio: { src: "/work/portfolio-v2/cover.webp", alt: "Portfolio v2 hero" },
  safalPhone: { src: "/work/safal-vidyalaya/phone-life.webp", alt: "Safal Vidyalaya on a phone" },
  pitWall: { src: "/work/ri360/theme-pit.webp", alt: "RI360 in the pit-wall theme" },
};
export const SERVICE_SHOT: Record<string, { src: string; alt: string }> = {
  brand: SHOT.brand,
  product: SHOT.safal,
  web: SHOT.portfolio,
  systems: SHOT.brandStudio,
  data: SHOT.ri360,
};
/** Founding starting prices, in US dollars. The full price is agreed from a written brief. */
export const PRICE: Record<string, { from: string; note?: string }> = {
  brand: { from: "$1,000" },
  product: { from: "$2,000", note: "or a UX audit for a fixed $350" },
  web: { from: "$1,200" },
  systems: { from: "$1,500" },
  data: { from: "$2,000" },
};
const pad = (n: number) => String(n).padStart(2, "0");
export const START_LABEL: Record<string, string> = {
  brand: "Start a brand project",
  product: "Start a product project",
  web: "Start a website project",
  systems: "Start a design system project",
  data: "Start a data project",
};

export const START_TYPE: Record<string, string> = { brand: "brand", product: "product", web: "website", systems: "system", data: "data" };

export const EVERY_PROJECT = [
  { title: "One person, start to finish", detail: "The person who designs it builds it, so nothing is lost in a handoff." },
  { title: "A written brief first", detail: "The problem, who it is for and what done looks like, agreed before work starts." },
  { title: "Live previews as it grows", detail: "You review real, working pages and screens, not just pictures of them." },
  { title: "Phone, desktop and accessibility", detail: "Designed for every screen size, with readable contrast and keyboard use checked." },
  { title: "Every file at handover", detail: "Figma files, code, exported assets and notes on how it all fits together." },
];

export const PROCESS = [
  { title: "Brief", body: "A short call and a written brief: the problem, who it is for, and what done looks like." },
  { title: "Shape", body: "Structure, flows and a direction in Figma, reviewed together before anything is polished." },
  { title: "Build", body: "Design and production code from the same hands, shared as live previews as it grows." },
  { title: "Launch", body: "Ship, hand over the files and the system, and stay close while it settles." },
];

export const RIBBON_A = ["Calm, exact, quietly alive", "Racing + Intelligence"];
export const RIBBON_B = ["Designed and built by one person", "From the first sketch to the live product"];

export function Ribbon({ items, tilt, reverse }: { items: string[]; tilt: number; reverse?: boolean }) {
  const row = [...items, ...items, ...items];
  return (
    <div className="se-ribbon absolute inset-x-[-10%] border-y border-rc-paper/10 bg-rc-paper/[0.08] py-3" style={{ rotate: `${tilt}deg` }}>
      <div className={cn("rc-marquee flex w-max gap-10 whitespace-nowrap text-sm text-rc-paper/70", reverse && "[animation-direction:reverse]")}>
        {[...row, ...row].map((t, i) => (
          <span key={i} className="flex items-center gap-10">
            {t}
            <span aria-hidden="true" className="h-1 w-5 rounded-full bg-rc-paper/25" />
          </span>
        ))}
      </div>
    </div>
  );
}

function Shot({ src, alt, className, sizes = "30vw", priority }: { src: string; alt: string; className?: string; sizes?: string; priority?: boolean }) {
  return (
    <div className={cn("relative overflow-clip bg-rc-deep shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] will-change-transform", className)}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover object-top" />
    </div>
  );
}

export function StartButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2 rounded-full bg-rc-paper py-1.5 pl-5 pr-1.5 text-sm font-medium text-rc-night transition-colors hover:bg-rc-almond focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue"
    >
      {children}
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rc-night/10">
        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" weight="bold" />
      </span>
    </Link>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-sm text-rc-paper/80 underline decoration-rc-paper/30 underline-offset-4 transition-colors hover:text-rc-paper hover:decoration-rc-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue">
      {children}
    </Link>
  );
}

/**
 * Phones: every service in one short list. Each row shows the name, the
 * one-line summary and a picture; tap it to open the full detail (who it is
 * for, what you get, the outcome) in place. One open at a time.
 */
function ServicesMobile() {
  const [open, setOpen] = useState<string | null>(null);
  const uid = useId();
  const wrap = useRef<HTMLElement>(null);

  // Scroll motion: the heading rises letter by letter, the ribbon of service
  // names drifts with the scroll, and each card swings up into place from
  // alternate sides as it enters, its picture settling from a zoom.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(".sm-heading", { type: "chars", mask: "chars" });
        gsap.from(split.chars, { yPercent: 110, duration: 0.9, ease: "expo.out", stagger: 0.025, scrollTrigger: { trigger: ".sm-heading", start: "top 85%" } });
        gsap.from(".sm-lede", { opacity: 0, y: RISE.y, duration: RISE.duration, ease: RISE.ease, scrollTrigger: { trigger: ".sm-heading", start: "top 85%" }, delay: 0.25 });
        gsap.fromTo(".sm-ribbon", { xPercent: 8 }, { xPercent: -14, ease: "none", scrollTrigger: { trigger: ".sm-ribbon", start: "top bottom", end: "bottom top", scrub: true } });
        gsap.utils.toArray<HTMLElement>(".sm-card").forEach((card, i) => {
          const st = { trigger: card, start: "top bottom", end: "top 72%", scrub: 0.6 };
          gsap.fromTo(card, { yPercent: 45, rotate: i % 2 ? 5 : -5, scale: 0.9, opacity: 0 }, { yPercent: 0, rotate: 0, scale: 1, opacity: 1, ease: "none", scrollTrigger: st });
          gsap.fromTo(card.querySelector(".sm-thumb img"), { scale: 1.6, rotate: i % 2 ? -8 : 8 }, { scale: 1, rotate: 0, ease: "none", scrollTrigger: st });
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: wrap }
  );

  // Opening a service: its picture wipes up out of the card and the details
  // rise in one after another.
  useEffect(() => {
    if (!open || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = document.getElementById(`m-${open}`);
    if (!card) return;
    const tl = gsap.timeline();
    tl.fromTo(card.querySelector(".sm-hero"), { clipPath: "inset(100% 0% 0% 0% round 16px)" }, { clipPath: "inset(0% 0% 0% 0% round 16px)", duration: 0.9, ease: "expo.out" }, 0.05)
      .fromTo(card.querySelector(".sm-hero img"), { scale: 1.3 }, { scale: 1, duration: 1.2, ease: "expo.out" }, 0.05)
      .fromTo(card.querySelectorAll(".sm-in"), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "expo.out", stagger: 0.06 }, 0.15);
    return () => {
      tl.kill();
    };
  }, [open]);

  // Links like /services#brand (from the home page) open that service here.
  useEffect(() => {
    if (window.matchMedia("(min-width: 768px)").matches) return;
    const fromHash = () => {
      const id = location.hash.slice(1);
      if (!SERVICES.some((s) => s.id === id)) return;
      requestAnimationFrame(() => {
        setOpen(id);
        // after the row has opened, so the browser's own hash jump doesn't win
        window.setTimeout(() => document.getElementById(`m-${id}`)?.scrollIntoView({ block: "start", behavior: "smooth" }), 550);
      });
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);
  return (
    <section ref={wrap} id="services-list" aria-labelledby="sm-title" className="scroll-mt-24 overflow-x-clip px-4 pb-16 pt-4 sm:px-6 md:hidden">
      <h2 id="sm-title" className="sm-heading font-heading text-[2.75rem] font-semibold uppercase leading-[0.92] tracking-[-0.05em]">
        Five<br />services
      </h2>
      <p className="sm-lede mt-4 max-w-[19rem] text-sm leading-relaxed text-rc-paper/60">Tap one to see who it is for, what you get and what you end up with.</p>

      {/* The five names on a tilted band that drifts as you scroll */}
      <div aria-hidden="true" className="-mx-4 mt-8 -rotate-3 border-y border-rc-paper/10 bg-rc-paper/[0.06] py-3 sm:-mx-6">
        <div className="sm-ribbon flex w-max gap-6 whitespace-nowrap font-heading text-2xl font-semibold uppercase tracking-[-0.03em]">
          {[...SERVICES, ...SERVICES].map((s, i) => (
            <span key={i} className="flex items-center gap-6">
              <span className={i % 2 ? "text-transparent [-webkit-text-stroke:1px_rgba(243,238,229,0.55)]" : "text-rc-paper/85"}>{s.title}</span>
              <span className="h-1.5 w-6 rounded-full bg-rc-foil/70" />
            </span>
          ))}
        </div>
      </div>

      <ul className="mt-10 space-y-3">
        {SERVICES.map((s) => {
          const isOpen = open === s.id;
          const panelId = `${uid}-${s.id}`;
          const work = s.work.map((slug) => CASE_STUDIES.find((c) => c.slug === slug)).filter((c): c is (typeof CASE_STUDIES)[number] => !!c);
          return (
            <li key={s.id} id={`m-${s.id}`} className={cn("sm-card scroll-mt-24 overflow-clip rounded-[1.25rem] transition-colors duration-300", isOpen ? "bg-rc-night" : "bg-rc-paper/[0.06]")}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : s.id)}
                className="flex w-full cursor-pointer items-center gap-4 p-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rc-blue"
              >
                <span className="sm-thumb relative h-14 w-14 shrink-0 overflow-clip rounded-xl bg-rc-deep">
                  <Image src={SERVICE_SHOT[s.id].src} alt="" fill sizes="56px" className="object-cover object-top" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-heading text-lg font-semibold leading-tight tracking-[-0.02em]">{s.title}</span>
                  <span className="mt-1 block text-[0.8125rem] leading-snug text-rc-paper/60">{s.line}</span>
                  <span className="mt-1.5 block text-xs text-rc-almond/90">From {PRICE[s.id].from}</span>
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
                    isOpen ? "rotate-45 bg-rc-paper text-rc-night" : "bg-rc-paper/10 text-rc-paper"
                  )}
                >
                  <Plus className="h-4 w-4" weight="bold" />
                </span>
              </button>

              <div
                id={panelId}
                role="region"
                aria-label={s.title}
                className={cn("grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
              >
                <div className="min-h-0 overflow-hidden" inert={!isOpen}>
                  <div className="space-y-7 px-4 pb-5 pt-1">
                    <div className="sm-hero relative aspect-[16/10] overflow-clip rounded-2xl bg-rc-deep">
                      <Image src={SERVICE_SHOT[s.id].src} alt={SERVICE_SHOT[s.id].alt} fill sizes="100vw" className="object-cover object-top" />
                    </div>
                    <div className="sm-in">
                      <h3 className="text-xs uppercase tracking-[0.08em] text-rc-paper/50">Good for</h3>
                      <ul className="mt-3 space-y-2">
                        {s.goodFor.map((g) => (
                          <li key={g} className="flex gap-2.5 text-[0.9375rem] leading-snug">
                            <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rc-foil" />
                            {g}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="sm-in">
                      <h3 className="text-xs uppercase tracking-[0.08em] text-rc-paper/50">What you get</h3>
                      <dl className="mt-2 divide-y divide-rc-paper/10">
                        {s.includes.map((inc) => (
                          <div key={inc.title} className="py-3">
                            <dt className="font-heading text-base font-semibold tracking-[-0.01em]">{inc.title}</dt>
                            <dd className="mt-1 text-sm leading-relaxed text-rc-paper/65">{inc.detail}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                    <div className="sm-in rounded-2xl bg-rc-paper/[0.06] p-4">
                      <h3 className="text-xs uppercase tracking-[0.08em] text-rc-paper/50">What you end up with</h3>
                      <p className="mt-2 font-heading text-lg font-semibold leading-snug tracking-[-0.02em]">{s.outcome}</p>
                      <p className="mt-4 border-t border-rc-paper/10 pt-3 text-sm text-rc-paper/70">
                        From <span className="font-heading text-base font-semibold text-rc-almond">{PRICE[s.id].from}</span>
                        {PRICE[s.id].note && <span>, {PRICE[s.id].note}</span>}
                      </p>
                    </div>
                    {work.length > 0 && (
                      <p className="sm-in flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-rc-paper/55">
                        Seen in
                        {work.map((c) => (
                          <TextLink key={c.slug} href={`/work/${c.slug}`}>
                            {c.shortTitle}
                          </TextLink>
                        ))}
                      </p>
                    )}
                    <div className="sm-in">
                      <StartButton href={`/start?type=${START_TYPE[s.id]}`}>{START_LABEL[s.id] ?? "Start a project"}</StartButton>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * /services: a dark editorial page with everything a client needs to know.
 *  1. Hero: "Design it. / Build it." split by a hairline, real work stacked
 *     through it, crossing ribbons.
 *  2. What I do: the promise beside a numbered index of the five services
 *     with starting prices (jump links).
 *  3. Each service in full, every one with the same parts in the same order:
 *     who it is for, what you end up with, what you get, the starting price,
 *     real projects and a way to start. A tab bar follows along.
 *  4. How a project runs, with what every project includes beside it.
 *  5. Closing statement.
 */
export function ServicesEditorial() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        /* Hero entrance */
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .from(".se-hair", { scaleX: 0, transformOrigin: "left center", duration: 1.4, ease: "expo.inOut" }, 0)
          .from(".se-stack > *", { yPercent: 60, opacity: 0, duration: 1.2, stagger: 0.12 }, 0.25)
          .from(".se-word", { yPercent: 105, duration: 1.1, stagger: 0.1 }, 0.4)
          .from(".se-fade", { opacity: 0, y: 14, duration: 0.8, stagger: 0.06 }, 0.8)
          .from(".se-hero .se-ribbon", { xPercent: (i: number) => (i % 2 ? 30 : -30), opacity: 0, duration: 1.4 }, 0.5);

        /* Hero on scroll: desktop only. On a phone the words would slide off screen. */
        mm.add("(min-width: 768px)", () => {
          const hero = { trigger: ".se-hero", start: "top top", end: "bottom top", scrub: true };
          gsap.to(".se-left", { xPercent: -18, ease: "none", scrollTrigger: hero });
          gsap.to(".se-right", { xPercent: 18, ease: "none", scrollTrigger: hero });
          gsap.to(".se-stack", { yPercent: -22, ease: "none", scrollTrigger: hero });
          gsap.to(".se-hero .se-ribbon", { yPercent: (i: number) => (i % 2 ? -60 : -120), ease: "none", scrollTrigger: hero });
        });

        /* Phones: the four pictures fan apart as you scroll past the hero */
        mm.add("(max-width: 767px)", () => {
          gsap.utils.toArray<HTMLElement>(".se-stack > *").forEach((el, i) => {
            gsap.to(el, { xPercent: i % 2 ? 10 : -10, yPercent: i < 2 ? -8 : 14, rotate: [-5, 4, 3, -4][i] ?? 0, ease: "none", scrollTrigger: { trigger: ".se-stack", start: "top 60%", end: "bottom top", scrub: true } });
          });
          gsap.to(".se-hero .se-ribbon", { xPercent: (i: number) => (i % 2 ? 12 : -12), ease: "none", scrollTrigger: { trigger: ".se-hero", start: "center center", end: "bottom top", scrub: true } });
        });

        /* Statements: grey to white */
        const statements = gsap.utils.toArray<HTMLElement>(".se-statement").map((el) => {
          const split = SplitText.create(el, { type: "words" });
          gsap.fromTo(split.words, { opacity: 0.18 }, { opacity: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true } });
          return split;
        });
        gsap.utils.toArray<HTMLElement>(".se-float").forEach((el, i) =>
          gsap.fromTo(el, { yPercent: 25 + (i % 3) * 15 }, { yPercent: -25 - (i % 3) * 15, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } })
        );

        /* Each service: image wipes up, details rise */
        gsap.utils.toArray<HTMLElement>(".se-service").forEach((sec) => {
          const st = { trigger: sec, start: "top 70%" };
          gsap.fromTo(sec.querySelector(".se-frame"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "expo.out", scrollTrigger: st });
          gsap.from(sec.querySelectorAll(".se-in"), { y: RISE.y, opacity: 0, duration: RISE.duration, ease: RISE.ease, stagger: 0.06, scrollTrigger: st });
          gsap.from(sec.querySelector(".se-line"), { scaleX: 0, transformOrigin: "left center", duration: 1.3, ease: "expo.inOut", scrollTrigger: st });
        });

        /* Rows that draw in */
        gsap.utils.toArray<HTMLElement>(".se-row").forEach((row) => {
          const line = row.querySelector(".se-row-line");
          if (line) gsap.from(line, { scaleX: 0, transformOrigin: "left center", duration: 1.2, ease: "expo.inOut", scrollTrigger: { trigger: row, start: "top 88%" } });
          gsap.from(row.querySelectorAll(".se-row-in"), { y: RISE.y, opacity: 0, duration: RISE.duration, ease: RISE.ease, stagger: 0.06, scrollTrigger: { trigger: row, start: "top 88%" } });
        });

        return () => statements.forEach((s) => s.revert());
      });

      /* Tablets and laptops: the tab bar follows the service being read.
         A plain swap, so it also runs with reduced motion. */
      mm.add("(min-width: 768px)", () => {
        const navs = gsap.utils.toArray<HTMLElement>(".se-nav");
        const secs = gsap.utils.toArray<HTMLElement>(".se-service");
        let current = -1;
        const pick = () => {
          const line = window.innerHeight * 0.45;
          let idx = 0;
          secs.forEach((sec, i) => {
            if (sec.getBoundingClientRect().top < line) idx = i;
          });
          if (idx === current) return;
          current = idx;
          navs.forEach((n, j) => {
            n.dataset.active = String(j === idx);
            if (j === idx) n.setAttribute("aria-current", "true");
            else n.removeAttribute("aria-current");
          });
        };
        ScrollTrigger.create({ trigger: ".se-detail", start: "top bottom", end: "bottom top", onUpdate: pick, onRefresh: pick });
        pick();
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <div ref={root} className="bg-rc-ink text-rc-paper">
      {/* 1. Hero */}
      <section className="se-hero relative flex flex-col overflow-clip px-4 pb-16 pt-32 sm:px-6 md:block md:h-[100svh] md:min-h-[720px] md:p-0">
        <div aria-hidden="true" className="se-hair absolute inset-x-[4%] top-1/2 hidden h-px bg-rc-paper/20 md:block" />

        <div className="se-stack relative z-10 order-4 mt-12 grid w-full grid-cols-2 gap-3 md:absolute md:mt-0 md:flex md:flex-col md:left-1/2 md:top-[12%] md:w-[min(17vw,250px)] md:-translate-x-1/2">
          <Shot {...SHOT.brandStudio} className="aspect-[16/10]" priority />
          <Shot {...SHOT.ri360} className="aspect-[16/10]" priority />
          <Shot {...SHOT.portfolio} className="aspect-[16/10]" priority />
          <Shot {...SHOT.safal} className="aspect-[16/10]" />
        </div>

        <h1 className="relative z-20 font-heading text-[clamp(3rem,6.1vw,7rem)] font-semibold uppercase leading-[0.9] tracking-[-0.05em] md:static md:mt-0">
          <span className="se-left block overflow-clip md:absolute md:left-[4%] md:top-[calc(50%-1.02em)]">
            <span className="se-word block">Design it.</span>
          </span>
          <span className="se-right block overflow-clip text-rc-paper/75 md:absolute md:right-[4%] md:top-[calc(50%+0.12em)]">
            <span className="se-word block">Build it.</span>
          </span>
        </h1>

        <p className="se-fade relative z-20 mt-8 max-w-[17rem] text-sm leading-relaxed text-rc-paper/70 md:absolute md:left-[4%] md:top-[57%] md:mt-0">
          Brand, product, web, systems and data, designed and built by one person, from the first question to the live product.
        </p>
        <div className="se-fade relative z-20 mt-8 flex flex-wrap items-center gap-5 md:absolute md:right-[4%] md:top-[68%] md:mt-0">
          <StartButton href="/start">Start a project</StartButton>
          <span className="md:hidden"><TextLink href="#services-list">See every service</TextLink></span>
          <span className="hidden md:inline"><TextLink href="#services">See every service</TextLink></span>
        </div>

        <div aria-hidden="true" className="relative order-5 -mx-4 mt-10 sm:-mx-6 md:absolute md:inset-x-0 md:bottom-10 md:mx-0 md:mt-0">
          <div className="relative h-28">
            <div className="absolute inset-x-0 top-2">
              <Ribbon items={RIBBON_A} tilt={-2.5} />
            </div>
            <div className="absolute inset-x-0 top-14">
              <Ribbon items={RIBBON_B} tilt={1.8} reverse />
            </div>
          </div>
        </div>
      </section>

      {/* 2. What I do: the promise on the left, the five services as a
          numbered index with starting prices on the right. */}
      <section id="services" aria-labelledby="se-glance-title" className="scroll-mt-24 px-4 pb-4 pt-20 sm:px-6 md:py-32 lg:px-8">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 id="se-glance-title" className="font-heading text-[clamp(2rem,3.6vw,3rem)] font-semibold uppercase leading-[1] tracking-[-0.04em]">
              What I do
            </h2>
            <p className="se-statement mt-6 font-heading text-[clamp(1.5rem,2.6vw,2.25rem)] font-semibold leading-[1.1] tracking-[-0.03em]">
              One person across every stage, from the first question to the last pixel.
            </p>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-rc-paper/60 md:text-base">
              Every engagement is shaped to the problem. Some start with strategy, others with a brand or a product. The aim stays the same: work that is clear, cohesive and built to last.
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-rc-paper/60">
              Starting prices are in US dollars. Every project gets a written brief and a fixed price before any work begins.
            </p>
          </div>
          <ol className="hidden border-t border-rc-paper/15 md:block lg:col-span-7">
            {SERVICES.map((s, i) => (
              <li key={s.id} className="se-row relative border-b border-rc-paper/15">
                <a href={`#${s.id}`} className="se-row-in group grid grid-cols-12 items-baseline gap-4 py-6 transition-colors hover:text-rc-almond focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue">
                  <span className="col-span-1 font-mono text-xs text-rc-foil">{pad(i + 1)}</span>
                  <span className="col-span-7">
                    <span className="block font-heading text-2xl font-semibold leading-tight tracking-[-0.02em]">{s.title}</span>
                    <span className="mt-1.5 block text-sm leading-relaxed text-rc-paper/60">{s.line}</span>
                  </span>
                  <span className="col-span-3 text-right">
                    <span className="block text-xs uppercase tracking-[0.08em] text-rc-paper/45">From</span>
                    <span className="font-heading text-xl font-semibold tracking-[-0.02em] text-rc-almond">{PRICE[s.id].from}</span>
                  </span>
                  <span className="col-span-1 flex justify-end">
                    <ArrowUpRight className="h-4 w-4 rotate-90 transition-transform duration-300 group-hover:translate-y-1" weight="bold" />
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Phones: the five services as one tap-to-open list */}
      <ServicesMobile />

      {/* 3. Each service in full, all with the same parts in the same order:
          who it is for, what you get, what you end up with, the starting price
          and a way to start. A tab bar stays at the top and follows along. */}
      <section aria-label="Services in detail" className="se-detail hidden px-4 sm:px-6 md:block lg:px-8">
        <div className="mx-auto max-w-6xl">
          <nav aria-label="Jump to a service" className="sticky top-24 z-30 mx-auto mb-4 w-fit max-w-full overflow-x-auto rounded-full border border-rc-paper/10 bg-rc-night/90 p-1 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.7)] backdrop-blur">
            <ol className="flex gap-1 whitespace-nowrap">
              {SERVICES.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} data-active={i === 0 ? "true" : "false"} className="se-nav block rounded-full px-4 py-2 text-sm focus-visible:outline-2 focus-visible:outline-rc-blue">
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {SERVICES.map((s, i) => {
            const work = s.work.map((slug) => CASE_STUDIES.find((c) => c.slug === slug)).filter((c): c is (typeof CASE_STUDIES)[number] => !!c);
            const note = PRICE[s.id].note;
            return (
              <article key={s.id} id={s.id} aria-labelledby={`se-${s.id}`} className="se-service relative scroll-mt-44 py-20 lg:py-24">
                <span aria-hidden="true" className="se-line absolute inset-x-0 top-0 h-px bg-rc-paper/15" />
                <header className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
                  <div className="lg:col-span-8">
                    <p className="se-in font-mono text-xs text-rc-foil">
                      {pad(i + 1)} / {pad(SERVICES.length)}
                    </p>
                    <h2 id={`se-${s.id}`} className="se-in mt-3 font-heading text-[clamp(2.5rem,5vw,4.5rem)] font-semibold uppercase leading-[0.92] tracking-[-0.05em]">
                      {s.title}
                    </h2>
                    <p className="se-in mt-5 max-w-xl text-lg leading-relaxed text-rc-paper/75">{s.line}</p>
                  </div>
                  <div className="se-in lg:col-span-4 lg:text-right">
                    <p className="text-xs uppercase tracking-[0.08em] text-rc-paper/50">Starting at</p>
                    <p className="mt-1 font-heading text-[2.5rem] font-semibold leading-none tracking-[-0.03em] text-rc-almond">{PRICE[s.id].from}</p>
                    {note && <p className="mt-2 text-sm text-rc-paper/60">{note.charAt(0).toUpperCase() + note.slice(1)}</p>}
                  </div>
                </header>

                <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
                  <div className="lg:col-span-5">
                    <div className="se-frame relative aspect-[4/3] overflow-clip rounded-[1rem] bg-rc-deep shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)]">
                      <Image src={SERVICE_SHOT[s.id].src} alt={SERVICE_SHOT[s.id].alt} fill sizes="(min-width: 1024px) 420px, 92vw" className="object-cover object-top" />
                    </div>
                    {work.length > 0 && (
                      <p className="se-in mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-rc-paper/55">
                        Seen in
                        {work.map((c) => (
                          <TextLink key={c.slug} href={`/work/${c.slug}`}>
                            {c.shortTitle}
                          </TextLink>
                        ))}
                      </p>
                    )}
                  </div>

                  <div className="space-y-12 lg:col-span-7">
                    <div className="se-in grid grid-cols-1 gap-10 sm:grid-cols-2">
                      <div>
                        <h3 className="text-sm text-rc-paper/55">Good for</h3>
                        <ul className="mt-4 space-y-2.5">
                          {s.goodFor.map((g) => (
                            <li key={g} className="flex gap-3 text-base leading-snug">
                              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rc-foil" />
                              {g}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h3 className="text-sm text-rc-paper/55">What you end up with</h3>
                        <p className="mt-4 font-heading text-[clamp(1.25rem,1.8vw,1.5rem)] font-semibold leading-snug tracking-[-0.02em]">{s.outcome}</p>
                      </div>
                    </div>

                    <div className="se-in">
                      <h3 className="text-sm text-rc-paper/55">What you get</h3>
                      <dl className="mt-4 grid grid-cols-1 gap-x-8 border-t border-rc-paper/10 sm:grid-cols-2">
                        {s.includes.map((inc) => (
                          <div key={inc.title} className="border-b border-rc-paper/10 py-4">
                            <dt className="font-heading text-base font-semibold tracking-[-0.01em]">{inc.title}</dt>
                            <dd className="mt-1 text-sm leading-relaxed text-rc-paper/65">{inc.detail}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    <div className="se-in">
                      <StartButton href={`/start?type=${START_TYPE[s.id]}`}>{START_LABEL[s.id] ?? "Start a project"}</StartButton>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 5. How a project runs, with what every project includes beside it */}
      <section aria-labelledby="se-process-title" className="px-4 py-14 sm:px-6 md:py-24 lg:px-8">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 id="se-process-title" className="font-heading text-[clamp(2rem,3.6vw,3rem)] font-semibold uppercase leading-[1] tracking-[-0.04em]">
              How a project runs
            </h2>
            <div className="mt-10 rounded-[1.25rem] bg-rc-night p-6 sm:p-7">
              <h3 className="text-sm text-rc-paper/55">Every project includes</h3>
              <ul className="mt-4 divide-y divide-rc-paper/10">
                {EVERY_PROJECT.map((e) => (
                  <li key={e.title} className="se-row relative flex gap-3 py-3.5">
                    <span aria-hidden="true" className="se-row-in mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rc-foil" />
                    <div className="se-row-in">
                      <p className="font-heading text-base font-semibold leading-tight tracking-[-0.01em]">{e.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-rc-paper/60">{e.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <ol className="lg:col-span-7 lg:pt-2">
            {PROCESS.map((p, i) => (
              <li key={p.title} className="se-row relative py-6 md:py-8">
                <span aria-hidden="true" className="se-row-line absolute inset-x-0 top-0 h-px bg-rc-paper/20" />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <p className="se-row-in font-heading text-xl font-semibold uppercase tracking-[-0.02em] sm:col-span-4">
                    <span className="mr-3 font-mono text-xs font-normal text-rc-foil">{String(i + 1).padStart(2, "0")}</span>
                    {p.title}
                  </p>
                  <p className="se-row-in text-base leading-relaxed text-rc-paper/65 sm:col-span-8">{p.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 6. Closing */}
      <section className="relative overflow-clip px-4 pb-48 pt-14 sm:px-6 md:pb-52 md:pt-24 lg:px-8">
        <Shot {...SHOT.ri360} className="se-float absolute left-[4%] top-[6%] hidden aspect-[16/10] w-[17vw] md:block" />
        <Shot {...SHOT.brand} className="se-float absolute right-[5%] top-[30%] hidden aspect-[4/3] w-[15vw] md:block" />
        <div className="relative mx-auto max-w-4xl text-center">
          <p className="se-statement font-heading text-[clamp(1.75rem,4.4vw,4rem)] font-semibold uppercase leading-[1.02] tracking-[-0.04em]">
            Good work starts with good questions. Strategy gives it direction, design gives it form, and the build makes it real.
          </p>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6">
            <StartButton href="/start">Start a project</StartButton>
            <TextLink href="/work">See the work</TextLink>
          </div>
        </div>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-12">
          <div className="relative h-28">
            <div className="absolute inset-x-0 top-2">
              <Ribbon items={RIBBON_B} tilt={2.2} />
            </div>
            <div className="absolute inset-x-0 top-14">
              <Ribbon items={RIBBON_A} tilt={-1.6} reverse />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
