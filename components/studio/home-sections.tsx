"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Plus, X } from "@phosphor-icons/react";
import { ABOUT, CASE_STUDIES, SERVICES, STUDIO_INFO } from "@/lib/studio-data";
import { PillButton } from "@/components/studio/motion-primitives";
import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReducedMotion, RISE } from "@/lib/gsap";
import { PRICE, SERVICE_SHOT, Ribbon, RIBBON_A, RIBBON_B, StartButton, TextLink } from "@/components/studio/services-editorial";
import { cn } from "@/lib/utils";
import { BigTitle } from "@/components/studio/big-title";
import { useBandGrow, useLineReveal, useWordFade } from "@/components/studio/line-reveal";

const pad = (n: number) => String(n).padStart(2, "0");
const STEPS = ["Brief", "Shape", "Build", "Launch"];

/* ------------------------------------------------------------------ */
/* Services: the Services page's look, in a shorter home version       */
/* ------------------------------------------------------------------ */

/**
 * Home services, in the same dark editorial style as /services:
 *  - SERVICES set big, the promise fading from grey to white, the four steps
 *    and a way to start.
 *  - A framed picture that follows the service you point at or scroll past.
 *  - The five services as a numbered index with starting prices, each row
 *    drawing in, with where it was used and a link to its full detail.
 *  - The two crossing ribbons from the Services page along the bottom.
 */
export function ServicesStack() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const statement = SplitText.create(".hs-statement", { type: "words" });
        gsap.fromTo(statement.words, { opacity: 0.18 }, { opacity: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: ".hs-statement", start: "top 80%", end: "bottom 50%", scrub: true } });
        gsap.from(".hs-fade", { opacity: 0, y: RISE.y, duration: RISE.duration, ease: RISE.ease, stagger: 0.08, scrollTrigger: { trigger: ".hs-statement", start: "top 85%" } });
        gsap.fromTo(".hs-frame", { clipPath: "inset(100% 0% 0% 0% round 1rem)" }, { clipPath: "inset(0% 0% 0% 0% round 1rem)", duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".hs-frame", start: "top 85%" } });
        gsap.utils.toArray<HTMLElement>(".hs-row").forEach((row) => {
          gsap.from(row.querySelector(".hs-row-line"), { scaleX: 0, transformOrigin: "left center", duration: 1.2, ease: "expo.inOut", scrollTrigger: { trigger: row, start: "top 88%" } });
          gsap.from(row.querySelectorAll(".hs-row-in"), { y: RISE.y, opacity: 0, duration: RISE.duration, ease: RISE.ease, stagger: 0.06, scrollTrigger: { trigger: row, start: "top 88%" } });
        });
        gsap.from(".hs-ribbons .se-ribbon", { xPercent: (i: number) => (i % 2 ? 30 : -30), opacity: 0, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ".hs-ribbons", start: "top 95%" } });
        return () => statement.revert();
      });

      // Laptops: the picture follows the row in the middle of the screen.
      // A plain swap, so it also runs with reduced motion.
      mm.add("(min-width: 1024px)", () => {
        gsap.utils.toArray<HTMLElement>(".hs-row").forEach((row, i) => {
          ScrollTrigger.create({ trigger: row, start: "top 55%", end: "bottom 55%", onToggle: (self) => self.isActive && setActive(i) });
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} id="services" aria-labelledby="hs-services-title" className="relative mx-2 overflow-clip rounded-[2rem] bg-rc-ink px-4 pb-0 pt-24 text-rc-paper sm:mx-4 sm:px-6 sm:pt-32 lg:px-8">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <BigTitle id="hs-services-title" label="Services" meta={`${pad(SERVICES.length)} services`} metaTone="text-rc-foil" size="text-[clamp(3.5rem,9vw,9.5rem)]" className="lg:col-span-12" />
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="hs-statement font-heading text-[clamp(1.375rem,2vw,1.75rem)] font-semibold leading-[1.15] tracking-[-0.03em]">
              One person across every stage, from the first question to the live product.
            </p>
            <ol className="hs-fade mt-6 flex flex-wrap items-center gap-2" aria-label="How a project runs">
              {STEPS.map((s, i) => (
                <li key={s} className="flex items-center gap-2 text-sm">
                  <span className="font-mono text-xs text-rc-foil">{pad(i + 1)}</span>
                  <span className="text-rc-paper/80">{s}</span>
                  {i < STEPS.length - 1 && <span aria-hidden="true" className="ml-1 h-px w-5 bg-rc-paper/25" />}
                </li>
              ))}
            </ol>

            <div className="hs-frame relative mt-8 hidden aspect-[16/11] overflow-clip rounded-[1rem] bg-rc-deep shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] lg:block">
              {SERVICES.map((s, i) => (
                <Image
                  key={s.id}
                  src={SERVICE_SHOT[s.id].src}
                  alt={i === active ? SERVICE_SHOT[s.id].alt : ""}
                  aria-hidden={i !== active}
                  fill
                  sizes="420px"
                  className={cn(
                    "object-cover object-top transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.14,1,0.34,1)]",
                    i === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"
                  )}
                />
              ))}
              <span className="absolute bottom-3 left-3 rounded-full bg-rc-night/80 px-3 py-1 text-xs text-rc-paper backdrop-blur">{SERVICES[active].title}</span>
            </div>

            <div className="hs-fade mt-8 flex flex-wrap items-center gap-5">
              <StartButton href="/start">Start a project</StartButton>
              <TextLink href="/services">See every service</TextLink>
            </div>
            <p className="hs-fade mt-5 max-w-md text-sm leading-relaxed text-rc-paper/55">
              Starting prices are in US dollars. Every project gets a written brief and a fixed price before any work begins.
            </p>
          </div>
        </div>

        <ol className="lg:col-span-7">
          {SERVICES.map((s, i) => (
            <li
              key={s.id}
              className="hs-row relative py-8 lg:py-10"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
            >
              <span aria-hidden="true" className="hs-row-line absolute inset-x-0 top-0 h-px bg-rc-paper/15" />
              <div className="grid grid-cols-12 items-start gap-x-4 gap-y-4">
                <span className="hs-row-in col-span-2 font-mono text-xs text-rc-foil sm:col-span-1">{pad(i + 1)}</span>
                <div className="col-span-10 sm:col-span-8">
                  <h3 className="hs-row-in">
                    <Link
                      href={`/services#${s.id}`}
                      className={cn(
                        "group inline-flex items-baseline gap-3 font-heading text-[clamp(1.75rem,3vw,2.5rem)] font-semibold uppercase leading-[0.95] tracking-[-0.04em] transition-colors hover:text-rc-almond focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue",
                        i === active ? "lg:text-rc-paper" : "lg:text-rc-paper/55"
                      )}
                    >
                      {s.title}
                      <ArrowUpRight className="h-5 w-5 shrink-0 translate-y-0.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" weight="bold" />
                    </Link>
                  </h3>
                  <p className="hs-row-in mt-3 max-w-lg text-base leading-relaxed text-rc-paper/65">{s.line}</p>
                  <ul className="hs-row-in mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-rc-paper/80">
                    {s.deliverables.map((d) => (
                      <li key={d} className="flex items-center gap-2">
                        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-rc-foil" />
                        {d}
                      </li>
                    ))}
                  </ul>
                  {s.work.length > 0 && (
                    <p className="hs-row-in mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-rc-paper/50">
                      Seen in
                      {s.work.map((slug) => {
                        const st = CASE_STUDIES.find((c) => c.slug === slug);
                        if (!st) return null;
                        return (
                          <TextLink key={slug} href={`/work/${slug}`}>
                            {st.shortTitle}
                          </TextLink>
                        );
                      })}
                    </p>
                  )}
                </div>
                <div className="hs-row-in col-span-10 col-start-3 sm:col-span-3 sm:col-start-auto sm:text-right">
                  <span className="block text-xs uppercase tracking-[0.08em] text-rc-paper/45">From</span>
                  <span className="font-heading text-2xl font-semibold tracking-[-0.02em] text-rc-almond">{PRICE[s.id].from}</span>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div aria-hidden="true" className="hs-ribbons relative -mx-4 mt-16 sm:-mx-6 lg:-mx-8">
        <div className="relative h-32">
          <div className="absolute inset-x-0 top-4">
            <Ribbon items={RIBBON_A} tilt={-2.5} />
          </div>
          <div className="absolute inset-x-0 top-16">
            <Ribbon items={RIBBON_B} tilt={1.8} reverse />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* One person: headline with picture chips, marquee, bento, founder card */
/* ------------------------------------------------------------------ */

function Chip({ children, tone }: { children: React.ReactNode; tone: string }) {
  return (
    <span className="hs-chip relative mx-[0.12em] inline-flex h-[0.82em] w-[1.45em] translate-y-[0.08em] items-center justify-center overflow-clip rounded-[0.22em] align-baseline" style={{ backgroundColor: tone }}>
      {children}
    </span>
  );
}

const DISCIPLINES = ["Brand identity", "Product UI/UX", "Websites", "Motion", "Design systems", "Data and telemetry UI"];

export function OnePerson() {
  const root = useRef<HTMLElement>(null);
  const [origin, setOrigin] = useState<HTMLElement | null>(null);
  useWordFade(root, ".hs-words");


  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // A plain rise (no line splitting): splitting would rebuild the
        // headline's markup and strip the chip button's click handler.
        gsap.from(".hs-one", { y: RISE.y, opacity: 0, duration: RISE.duration, ease: RISE.ease, scrollTrigger: { trigger: ".hs-one", start: "top 85%" } });
        gsap.from(".hs-chip", { scale: 0, rotation: -20, duration: 0.9, ease: "back.out(2)", stagger: 0.12, delay: 0.3, scrollTrigger: { trigger: ".hs-one", start: "top 80%" } });
        gsap.from(".hs-bento > *", { y: RISE.y, opacity: 0, duration: RISE.duration, ease: RISE.ease, stagger: 0.08, scrollTrigger: { trigger: ".hs-bento", start: "top 80%" } });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} aria-labelledby="hs-one-title" className="overflow-x-clip py-28 sm:py-36">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 id="hs-one-title" className="hs-one font-display text-[clamp(2.5rem,7vw,6.5rem)] leading-[0.95] tracking-[-0.06em] text-rc-night">
          Designed{" "}
          <button
            type="button"
            onClick={(e) => setOrigin(e.currentTarget)}
            aria-haspopup="dialog"
            aria-label="Meet the founder"
            className="hs-chip group relative mx-[0.12em] inline-flex h-[0.82em] w-[1.45em] translate-y-[0.08em] cursor-pointer items-center justify-center rounded-[0.22em] bg-rc-blue align-baseline transition-transform duration-300 hover:-rotate-6 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-night"
          >
            <span aria-hidden="true" className="absolute -inset-1 animate-ping rounded-[0.26em] border-2 border-rc-blue/50 [animation-duration:2.4s] motion-reduce:hidden" />
            <Image src="/mantissa/mantissa-mark-obsidian.svg" alt="" loading="eager" unoptimized width={571} height={500} className="h-[58%] w-auto" />
            <span className="pointer-events-none absolute -top-[0.55em] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-rc-night px-2.5 py-1 text-[0.13em] font-medium tracking-normal text-rc-paper">
              Meet the founder
            </span>
          </button>{" "}
          and built by{" "}
          <Chip tone="var(--rc-night)">
            <Image src="/mantissa/mantissa-mark-pearl.svg" alt="" loading="eager" unoptimized width={571} height={500} className="h-[56%] w-auto" />
          </Chip>{" "}
          one person.
        </h2>
      </div>

      {/* Disciplines marquee */}
      <div aria-hidden="true" className="rc-marquee mt-14 flex w-max gap-6 whitespace-nowrap font-heading text-[clamp(1.5rem,3.2vw,2.75rem)] font-semibold tracking-[-0.04em] text-rc-night/85">
        {[...DISCIPLINES, ...DISCIPLINES].map((d, i) => (
          <span key={i} className="flex items-center gap-6">
            {d}
            <span className="h-[0.45em] w-[0.9em] rounded-full" style={{ backgroundColor: CASE_STUDIES[i % CASE_STUDIES.length].accent.bg }} />
          </span>
        ))}
      </div>
      <p className="sr-only">Disciplines: {DISCIPLINES.join(", ")}.</p>

      {/* Bento */}
      <div className="hs-bento mx-auto mt-14 grid max-w-6xl grid-cols-1 gap-3 px-4 sm:px-6 md:grid-cols-12 lg:px-8">
        <article className="rounded-[1.5rem] bg-rc-night p-8 text-rc-paper sm:p-10 md:col-span-7">
          <p className="text-sm text-rc-foil">The short version</p>
          <p className="hs-words mt-5 font-heading text-[clamp(1.5rem,2.6vw,2.25rem)] font-semibold leading-[1.15] tracking-[-0.03em]">{ABOUT.statement}</p>
          <p className="mt-6 text-base leading-relaxed text-rc-blue-300">{ABOUT.why}</p>
        </article>

        <article className="rounded-[1.5rem] bg-rc-blue p-8 text-rc-night sm:p-10 md:col-span-5">
          <p className="text-sm text-rc-night/70">How it started</p>
          <ol className="relative mt-6 space-y-5 border-l border-rc-night/25 pl-6">
            {ABOUT.timeline.map((t) => (
              <li key={t.when} className="relative">
                <span aria-hidden="true" className="absolute -left-[1.81rem] top-1.5 h-2.5 w-2.5 rounded-full bg-rc-night ring-4 ring-rc-blue" />
                <p className="font-heading text-lg font-semibold leading-none">{t.when}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-rc-night/80">{t.what}</p>
              </li>
            ))}
          </ol>
        </article>

        <article className="rounded-[1.5rem] bg-rc-almond p-8 text-rc-night sm:p-10 md:col-span-5">
          <dl className="divide-y divide-rc-night/12">
            {ABOUT.facts.map((f) => (
              <div key={f.label} className="flex justify-between gap-6 py-3.5 text-sm first:pt-0 last:pb-0">
                <dt className="text-rc-night/65">{f.label}</dt>
                <dd className="text-right font-medium">{f.value}</dd>
              </div>
            ))}
          </dl>
        </article>

        <article className="flex flex-col justify-between gap-6 rounded-[1.5rem] bg-rc-card p-8 text-rc-night ring-1 ring-rc-night/6 sm:flex-row sm:items-center sm:p-10 md:col-span-7">
          <div>
            <p className="font-heading text-2xl font-semibold tracking-[-0.03em]">Want the long version?</p>
            <p className="mt-1 text-sm text-rc-blue-700">From a CS degree to a design studio, with the detours.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={(e) => setOrigin(e.currentTarget)}
              aria-haspopup="dialog"
              className="rc-pressable inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-rc-night px-5 text-sm font-medium text-rc-paper hover:bg-rc-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue"
            >
              <Image src="/mantissa/mantissa-badge-dark.svg" alt="" loading="eager" unoptimized width={20} height={20} className="h-5 w-5 rounded-[22%] ring-1 ring-rc-paper/30" />
              Meet the founder
            </button>
            <Link href="/about" className="inline-flex h-11 items-center rounded-full border border-rc-night/20 px-5 text-sm font-medium hover:bg-rc-night/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue">
              Read the full story
            </Link>
          </div>
        </article>
      </div>

      {origin && <FounderCard origin={origin} onClose={() => setOrigin(null)} />}
    </section>
  );
}

/**
 * Founder card with a shared-element morph. Whatever opened it (the mascot
 * chip or the button) becomes the card: a stand-in shape grows from the
 * opener's exact box, corner radius and colour into the card's frame, while
 * the mascot flies from the opener to its place in the card. Then the real
 * card swaps in and its content rises. Closing runs it all back into the
 * opener and returns focus there.
 */
function FounderCard({ origin, onClose }: { origin: HTMLElement; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const morph = useRef<HTMLDivElement>(null);
  const fly = useRef<HTMLImageElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const busy = useRef(true);

  // Boxes of the opener (and its mascot) and of the card (and its mascot).
  const boxes = () => {
    const o = origin.getBoundingClientRect();
    const oImg = (origin.querySelector("img") ?? origin).getBoundingClientRect();
    const p = panel.current!.getBoundingClientRect();
    const pImg = panel.current!.querySelector(".fc-mascot")!.getBoundingClientRect();
    const os = getComputedStyle(origin);
    const box = (r: DOMRect) => ({ left: r.left, top: r.top, width: r.width, height: r.height });
    return { o: { ...box(o), borderRadius: os.borderTopLeftRadius, backgroundColor: os.backgroundColor }, oImg: box(oImg), p: { ...box(p), borderRadius: "28px", backgroundColor: getComputedStyle(panel.current!).backgroundColor }, pImg: box(pImg) };
  };

  const close = () => {
    if (busy.current) return;
    busy.current = true;
    const done = () => {
      gsap.set(origin, { clearProps: "visibility" });
      onClose();
      origin.focus();
    };
    if (prefersReducedMotion()) return done();
    const b = boxes();
    gsap
      .timeline({ onComplete: done })
      .to(".fc-in", { opacity: 0, y: 10, duration: 0.15, ease: "power2.in" })
      .set(panel.current, { autoAlpha: 0 })
      .set(morph.current, { ...b.p, autoAlpha: 1 })
      .set(fly.current, { ...b.pImg, autoAlpha: 1 })
      .to(morph.current, { ...b.o, duration: 0.6, ease: "expo.inOut" })
      .to(fly.current, { ...b.oImg, duration: 0.6, ease: "expo.inOut" }, "<")
      .to(backdrop.current, { opacity: 0, duration: 0.45 }, "<0.1");
  };

  useLayoutEffect(() => {
    document.documentElement.style.overflow = "hidden";
    if (prefersReducedMotion()) {
      busy.current = false;
      closeBtn.current?.focus();
    } else {
      const b = boxes();
      gsap.set(origin, { visibility: "hidden" });
      gsap.set(panel.current, { autoAlpha: 0 });
      gsap.set(morph.current, { ...b.o, autoAlpha: 1 });
      gsap.set(fly.current, { ...b.oImg, autoAlpha: 1 });
      gsap
        .timeline({
          onComplete: () => {
            busy.current = false;
            closeBtn.current?.focus();
          },
        })
        .fromTo(backdrop.current, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0)
        .to(morph.current, { ...b.p, duration: 0.8, ease: "expo.inOut" }, 0)
        .to(fly.current, { ...b.pImg, rotation: 360, duration: 0.8, ease: "expo.inOut" }, 0)
        .set(panel.current, { autoAlpha: 1 })
        .set([morph.current, fly.current], { autoAlpha: 0 })
        .fromTo(".fc-in", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out", stagger: 0.05 });
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && panel.current) {
        // keep focus inside the card
        const f = panel.current.querySelectorAll<HTMLElement>("a[href], button");
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      gsap.set(origin, { clearProps: "visibility" });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-[85] flex items-center justify-center p-3 sm:p-6">
      <div ref={backdrop} className="absolute inset-0 bg-rc-night/65 md:backdrop-blur-sm" onClick={close} />
      {/* Stand-ins for the morph (hidden once the card swaps in) */}
      <div ref={morph} aria-hidden="true" className="invisible fixed shadow-[0_40px_100px_-30px_rgba(0,0,0,0.6)]" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={fly} src="/mantissa/mantissa-badge-dark.svg" alt="" aria-hidden="true" className="invisible fixed z-10 rounded-[22%]" />

      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="fc-title"
        className="relative max-h-[92svh] w-full max-w-4xl overflow-y-auto rounded-[28px] bg-rc-blue text-rc-night shadow-[0_40px_100px_-30px_rgba(0,0,0,0.6)]"
      >
        <button
          ref={closeBtn}
          type="button"
          onClick={close}
          aria-label="Close"
          className="fc-in absolute right-4 top-4 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-rc-night text-rc-paper transition-transform duration-300 hover:rotate-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-paper"
        >
          <X className="h-4 w-4" weight="bold" />
        </button>
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="flex flex-col justify-between gap-8 p-8 sm:p-10 md:col-span-5">
            <div className="flex h-28 w-28 items-center justify-center rounded-full bg-rc-paper shadow-[0_16px_40px_-16px_rgba(31,42,54,0.6)] sm:h-36 sm:w-36">
              <Image src="/mantissa/mantissa-badge-dark.svg" alt="" loading="eager" unoptimized width={140} height={140} className="fc-mascot h-[72%] w-[72%] rounded-[22%]" />
            </div>
            <div>
              <h3 id="fc-title" className="fc-in font-heading text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
                Hi, I&apos;m {STUDIO_INFO.founder.split(" ")[0]}.
              </h3>
              <p className="fc-in mt-3 text-base text-rc-night/75">
                {STUDIO_INFO.founderRole}, {STUDIO_INFO.name}. {ABOUT.facts[0].value}.
              </p>
            </div>
          </div>
          <div className="space-y-7 rounded-[1.5rem] bg-rc-paper p-8 sm:p-10 md:col-span-7 md:m-3">
            <p className="fc-in text-lg leading-relaxed">{ABOUT.statement}</p>
            <p className="fc-in text-base leading-relaxed text-rc-deep">{ABOUT.why}</p>
            <ol className="fc-in grid grid-cols-2 gap-3">
              {ABOUT.timeline.map((t) => (
                <li key={t.when} className="rounded-xl bg-rc-almond/50 p-3.5">
                  <p className="font-heading text-base font-semibold leading-none">{t.when}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-rc-night/75">{t.what}</p>
                </li>
              ))}
            </ol>
            <div className="fc-in flex flex-wrap gap-2">
              <Link href="/about" className="rc-pressable inline-flex h-11 items-center rounded-full bg-rc-night px-5 text-sm font-medium text-rc-paper hover:bg-rc-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue">
                Read the full story
              </Link>
              <Link href="/start" className="inline-flex h-11 items-center rounded-full border border-rc-night/20 px-5 text-sm font-medium hover:bg-rc-night/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue">
                Start a project
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ------------------------------------------------------------------ */
/* Theme switch: Paper (day) and Pit wall (night), after RI360          */
/* ------------------------------------------------------------------ */

// Scene in a 560 x 160 viewBox. Bars are lap-time "hills": two layers.
const BACK = [52, 70, 88, 104, 96, 80, 66, 58, 72, 92, 112, 120, 104, 86, 70, 62, 76, 94, 84, 68, 56, 64, 74];
const FRONT = [30, 42, 56, 66, 58, 46, 38, 48, 62, 78, 70, 54, 44, 52, 66, 60, 46, 36, 44, 54, 40, 34, 28];
const TRACE = "M0 78 L40 74 L80 76 L120 80 L160 82 L200 86 L230 118 L250 70 L300 72 L340 75 L380 78 L420 82 L450 112 L470 66 L520 68 L560 70";
const LEDS = ["var(--rc-foil)", "var(--rc-foil)", "var(--rc-foil)", "var(--rc-foil)", "var(--rc-blue)", "var(--rc-blue)", "var(--rc-blue-300)", "var(--rc-blue-300)"];
const SKY = { day: "var(--rc-paper)", night: "var(--rc-night)" };
const HILL = { day: ["var(--rc-almond)", "var(--rc-blue)"], night: ["var(--rc-deep)", "var(--rc-blue-700)"] };

export function CapsuleSwitch() {
  const root = useRef<HTMLElement>(null);
  useLineReveal(root, ".hs-reveal");
  useBandGrow(root);
  const [night, setNight] = useState(false);
  const first = useRef(true);

  // Flip to the pit wall once by itself when it comes into view.
  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    let t = 0;
    const st = ScrollTrigger.create({ trigger: el, start: "top 55%", once: true, onEnter: () => (t = window.setTimeout(() => setNight(true), 500)) });
    return () => {
      st.kill();
      clearTimeout(t);
    };
  }, []);

  // Each flip: the hills sink and rise again in a wave, the extras swap.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const back = gsap.utils.toArray<SVGRectElement>(".ts-back rect", root.current);
      const front = gsap.utils.toArray<SVGRectElement>(".ts-front rect", root.current);
      const from = night ? "start" : "end"; // the wave starts at the knob's old side
      const tl = gsap.timeline();
      if (!first.current) tl.to([...back, ...front], { scaleY: 0, transformOrigin: "50% 100%", duration: 0.22, ease: "power2.in", stagger: { each: 0.008, from } });
      tl.fromTo(back, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.7, ease: "back.out(1.8)", stagger: { each: 0.025, from } })
        .fromTo(front, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.7, ease: "back.out(2)", stagger: { each: 0.025, from } }, "<0.12")
        .fromTo(".ts-day", { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" }, { opacity: night ? 0 : 1, scale: night ? 0.4 : 1, duration: 0.5, ease: "back.out(2)" }, "<")
        .fromTo(".ts-led", { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: night ? 1 : 0, scale: night ? 1 : 0, duration: 0.3, ease: "back.out(3)", stagger: 0.05 }, "<0.1");
      if (night) tl.fromTo(".ts-trace", { strokeDashoffset: 700 }, { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut" }, "<0.1");
      first.current = false;
    },
    { scope: root, dependencies: [night] }
  );

  const mode = night ? "night" : "day";

  return (
    <section ref={root} aria-labelledby="hs-cap-title" className="mx-2 rounded-[2rem] bg-rc-linen px-4 py-24 text-center sm:mx-4 sm:py-28">
      <h2 id="hs-cap-title" className="hs-reveal mx-auto max-w-3xl font-heading text-[clamp(2.25rem,5.5vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.05em] text-rc-night">
        One system, <span className="text-rc-blue-700">two moods.</span>
      </h2>
      <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-rc-deep">RI360 ships a paper theme for reading and a pit wall for watching, both from one set of tokens. Flip it.</p>

      <button
        type="button"
        role="switch"
        aria-checked={night}
        aria-label="Pit wall theme"
        onClick={() => setNight((v) => !v)}
        className="relative mx-auto mt-12 block aspect-[560/160] w-[min(620px,88vw)] cursor-pointer overflow-clip rounded-full shadow-[0_24px_50px_-24px_rgba(31,42,54,0.55)] ring-[6px] ring-rc-card transition-[background-color] duration-700 focus-visible:outline-2 focus-visible:outline-offset-[10px] focus-visible:outline-rc-night"
        style={{ backgroundColor: SKY[mode] }}
      >
        <svg viewBox="0 0 560 160" className="absolute inset-0 h-full w-full" aria-hidden="true" preserveAspectRatio="none">
          {/* Day: a foil sun on the free (left) side */}
          <circle className="ts-day" cx="58" cy="44" r="15" fill="var(--rc-foil)" style={{ opacity: night ? 0 : 1 }} />
          {/* Night: the eight shift lights come on, on the free (right) side */}
          <g>
            {LEDS.map((c, i) => (
              <rect key={i} className="ts-led" x={330 + i * 22} y="26" width="14" height="20" rx="4" fill={c} style={{ opacity: night ? 1 : 0 }} />
            ))}
          </g>
          {/* Hills: lap-time bars, back and front */}
          <g className="ts-back">
            {BACK.map((h, i) => (
              <rect key={i} x={i * 24.5} y={160 - h} width="20" height={h + 12} rx="7" fill={HILL[mode][0]} className="transition-[fill] duration-500" />
            ))}
          </g>
          <path className="ts-trace" d={TRACE} fill="none" stroke="var(--rc-case-ri360)" strokeWidth="3" strokeLinejoin="round" strokeDasharray="700" style={{ opacity: night ? 1 : 0, transition: "opacity 0.3s" }} />
          <g className="ts-front">
            {FRONT.map((h, i) => (
              <rect key={i} x={i * 24.5 + 10} y={160 - h} width="18" height={h + 12} rx="6" fill={HILL[mode][1]} className="transition-[fill] duration-500" />
            ))}
          </g>
        </svg>

        {/* Knob: the obsidian m by day, the pearl m on the pit wall */}
        <span
          className="absolute top-[6.25%] aspect-square h-[87.5%] rounded-full shadow-[0_8px_20px_-6px_rgba(0,0,0,0.45)] transition-[left,transform,background-color] duration-700 ease-[cubic-bezier(0.7,-0.2,0.3,1.2)]"
          style={{ left: night ? "1.8%" : "calc(98.2% - 0px)", transform: night ? "none" : "translateX(-100%)", backgroundColor: night ? "var(--rc-deep)" : "var(--rc-card)" }}
        >
          <Image src="/mantissa/mantissa-mark-obsidian.svg" alt="" loading="eager" unoptimized width={571} height={500} className={cn("absolute inset-[22%] h-[56%] w-[56%] object-contain transition-[opacity,transform] duration-500", night ? "-rotate-90 scale-50 opacity-0" : "opacity-100")} />
          <Image src="/mantissa/mantissa-mark-pearl.svg" alt="" loading="eager" unoptimized width={571} height={500} className={cn("absolute inset-[22%] h-[56%] w-[56%] object-contain transition-[opacity,transform] delay-150 duration-500", night ? "opacity-100" : "rotate-90 scale-50 opacity-0")} />
        </span>
      </button>

      <p className="mt-6 flex items-center justify-center gap-3 text-sm font-medium text-rc-night">
        <span className={night ? "text-rc-blue-700" : ""}>Paper</span>
        <span aria-hidden="true" className="h-px w-6 bg-rc-night/25" />
        <span className={night ? "" : "text-rc-blue-700"}>Pit wall</span>
      </p>
      <p aria-live="polite" className="mx-auto mt-4 max-w-md text-base leading-relaxed text-rc-deep">
        {night
          ? "Pit wall: graphite, the shift lights on and the race trace in red, for watching numbers."
          : "Paper: warm pearl and obsidian ink, for reading an analysis."}
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <PillButton href="/work/ri360" variant="night">
          See RI360
        </PillButton>
        <Link href="/work/rcintel-brand-system" className="inline-flex h-11 items-center rounded-full border border-rc-night/20 px-5 text-sm font-medium text-rc-night hover:bg-rc-night/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue">
          The brand system
        </Link>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                  */
/* ------------------------------------------------------------------ */

const FAQ = [
  { q: "What do you design?", a: "Brand identities, product UI/UX, websites with motion, design systems, and data or telemetry interfaces. Most projects mix two or three of these." },
  { q: "Do you build it too, or only design it?", a: "Both. The same person takes it from the first sketch in Figma to production code, usually in Next.js, so nothing gets lost in a handoff." },
  { q: "How does a project run?", a: "Brief, shape, build, launch. A short call and a written brief first, then structure and direction reviewed together, then design and code shared as live previews, then launch and handover." },
  { q: "Where are you, and can we work across time zones?", a: "Mantissa is based in India (IST) and works with clients worldwide. Reviews happen on live previews, so you can check progress whenever suits you." },
  { q: "When can we start?", a: `Mantissa opens in January 2027, and briefs are welcome now. Send one through the project form and you'll get a reply by email.` },
  { q: "What does a project cost?", a: "Most projects start from $1,000. A UI/UX audit is a fixed $350 and takes about a week, which is the easiest way to start. Bigger work is quoted from a written brief after a short call, and you see the full price before anything begins." },
  { q: "How do I pay?", a: "50% to start and 50% before handover. I invoice in US dollars, or in pounds or euros if you prefer, and you pay by bank transfer from your own country." },
];

export function HomeFaq() {
  const root = useRef<HTMLElement>(null);
  useLineReveal(root, ".hs-reveal");
  useBandGrow(root);

  // Questions slide in one after another.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".rc-faq", { x: 60, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.07, scrollTrigger: { trigger: ".rc-faq", start: "top 85%" } });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} aria-labelledby="hs-faq-title" className="mx-2 rounded-[2rem] bg-rc-night px-4 py-24 text-rc-paper sm:mx-4 sm:px-6 sm:py-28 lg:px-8">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 lg:grid-cols-12">
        <BigTitle id="hs-faq-title" label="Questions clients ask" meta={`${pad(FAQ.length)} questions`} metaTone="text-rc-blue-300" size="text-[clamp(2.75rem,7vw,7rem)]" className="lg:col-span-12" />
        <div className="space-y-2 lg:col-span-8 lg:col-start-5">
          {FAQ.map((f) => (
            <details key={f.q} className="rc-faq group rounded-[1.1rem] bg-rc-deep/70 transition-colors open:bg-rc-deep">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-6 py-5 text-lg font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rc-blue [&::-webkit-details-marker]:hidden">
                {f.q}
                <Plus className="h-4 w-4 shrink-0 text-rc-almond transition-transform duration-300 group-open:rotate-45" weight="bold" />
              </summary>
              <p className="px-6 pb-6 text-base leading-relaxed text-rc-blue-300">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Closing card                                                         */
/* ------------------------------------------------------------------ */

export function ClosingCard() {
  const root = useRef<HTMLElement>(null);
  useLineReveal(root, ".hs-reveal", { delay: 0.15 });

  // The card opens up from a narrow strip to its full size as you reach it.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".hs-close-card",
          { scaleX: 0.7, scaleY: 0.8, y: 80 },
          { scaleX: 1, scaleY: 1, y: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 30%", scrub: 0.6 } }
        );
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} id="contact" aria-labelledby="hs-close-title" className="px-2 py-24 sm:px-4">
      <div className="hs-close-card mx-auto max-w-6xl rounded-[2rem] bg-rc-almond px-6 py-16 text-rc-night sm:px-12 sm:py-20">
        <h2 id="hs-close-title" className="hs-reveal font-display text-[clamp(3rem,9vw,8rem)] leading-[0.88] tracking-[-0.065em]">
          Let&apos;s build
          <br />
          the next one.
        </h2>
        <div className="mt-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-sm text-base leading-relaxed text-rc-deep">Tell me what you&apos;re making. Four questions, and the brief comes straight to my inbox.</p>
          <div className="flex flex-wrap gap-3">
            <PillButton href="/start" variant="night">
              Start a project
            </PillButton>
            <a href={`mailto:${STUDIO_INFO.email}`} className="inline-flex h-11 items-center rounded-full border border-rc-night/20 px-5 text-sm font-medium transition-colors hover:bg-rc-night/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue">
              {STUDIO_INFO.email}
            </a>
            <a href={STUDIO_INFO.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center rounded-full border border-rc-night/20 px-5 text-sm font-medium transition-colors hover:bg-rc-night/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue">
              Instagram {STUDIO_INFO.instagramHandle}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
