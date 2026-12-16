"use client";

import { type ReactNode, useRef } from "react";
import Image from "next/image";
import { PillMascot } from "@/components/studio/pill-mascot";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * Hero reel: five Brand Kit v2 cards that animate in and stay put.
 *
 *   1. Shuffle (~1.5s): the centre card cuts through the brand marks, cycling
 *      them about two and a half times, fast at first and slowing like a slot reel.
 *   2. Settle: it lands on the capsule mascot (live: its eyes follow the cursor).
 *   3. Fan out: the other four slide out from behind it, nearest first.
 *
 * Centring is pure CSS: the row is `justify-content: center`, and the cards
 * come in mirrored width pairs around the capsule, so it is always dead centre
 * (wider rows overflow evenly on both sides). GSAP only animates FROM the
 * stacked state and clears its transforms when done.
 */

const LEDS = ["var(--rc-foil)", "var(--rc-foil)", "var(--rc-foil)", "var(--rc-foil)", "var(--rc-blue)", "var(--rc-blue)", "var(--rc-deep)", "var(--rc-deep)"];

type Card = { key: string; aspect: string; label: string; ground: string; face: ReactNode };

const CARDS: Card[] = [
  {
    key: "seal",
    aspect: "3 / 4",
    label: "Mantissa badge",
    ground: "var(--rc-paper)",
    face: <Image src="/mantissa/mantissa-badge-dark.svg" alt="" loading="eager" unoptimized width={400} height={400} className="h-auto w-[62%] rounded-[12%]" />,
  },
  {
    key: "logo",
    aspect: "5 / 4",
    label: "Mantissa lockup",
    ground: "var(--rc-night)",
    face: <Image src="/mantissa/mantissa-lockup-pearl.svg" alt="" width={2269} height={603} priority unoptimized className="h-auto w-[72%]" />,
  },
  // ---- centre (index 2): capsule mascot, rendered with the shuffle faces ----
  { key: "capsule", aspect: "4 / 5", label: "The capsule mascot", ground: "var(--rc-almond)", face: null },
  {
    key: "values",
    aspect: "5 / 4",
    label: "Calm, exact, alive: the eight-LED shift light",
    ground: "var(--rc-deep)",
    face: (
      <div className="flex flex-col items-center gap-[9cqw]">
        <div className="flex gap-[2.6cqw]">
          {LEDS.map((c, i) => (
            <span key={i} className="rc-reel-led h-[11cqw] w-[6cqw] rounded-[1.4cqw]" style={{ backgroundColor: c }} />
          ))}
        </div>
        <p className="font-heading text-[8.5cqw] font-semibold leading-none tracking-[-0.03em] text-rc-almond">
          Calm, exact, alive.
        </p>
      </div>
    ),
  },
  {
    key: "watermark",
    aspect: "3 / 4",
    label: "Mantissa mark watermark",
    ground: "var(--rc-paper)",
    face: (
      <>
        <div aria-hidden="true" className="rc-reel-watermark absolute inset-0" />
        <Image src="/mantissa/mantissa-mark-obsidian.svg" alt="" loading="eager" unoptimized width={571} height={500} className="relative h-auto w-[52%]" />
      </>
    ),
  },
];
const CENTER = 2;

/** Shuffle cuts and their pacing: first cut gap, last cut gap (seconds). */
const CUTS = 13;
const GAP_FAST = 0.06;
const GAP_SLOW = 0.18;

/** Marks the centre card cuts through (repeated in order) before landing on the capsule. */
const SHUFFLE = [
  { ground: "var(--rc-night)", src: "/mantissa/mantissa-mark-pearl.svg", w: "46%" },
  { ground: "var(--rc-paper)", src: "/mantissa/mantissa-lockup-light.svg", w: "72%" },
  { ground: "var(--rc-deep)", src: "/mantissa/mantissa-stacked-pearl.svg", w: "62%" },
  { ground: "var(--rc-paper)", src: "/mantissa/mantissa-mark-obsidian.svg", w: "50%" },
  { ground: "var(--rc-night)", src: "/mantissa/mantissa-lockup-pearl.svg", w: "80%" },
];

export function HeroReel({ ready }: { ready: boolean }) {
  const stage = useRef<HTMLDivElement>(null);

  // Laptop scroll: as the page moves on, the hand of cards opens up. The side
  // cards spread outward, lift and tilt away from the capsule, and the
  // capsule leans forward a touch. It runs on the card faces, so it never
  // fights the intro, which moves the card slots.
  useGSAP(
    () => {
      const root = stage.current;
      if (!root) return;
      const hero = root.closest("section") ?? root;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
        gsap.utils.toArray<HTMLElement>(".rc-reel-card", root).forEach((card, i) => {
          const d = i - CENTER;
          const vars =
            d === 0
              ? { y: -14, scale: 1.05 }
              : { x: d * 34 + Math.sign(d) * 10, y: -Math.abs(d) * 12 + 4, rotate: d * 3.5 };
          gsap.to(card, { ...vars, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 } });
        });
      });
      return () => mm.revert();
    },
    { scope: stage }
  );

  useGSAP(
    () => {
      if (!ready || prefersReducedMotion() || !stage.current) return;
      const root = stage.current;
      const items = gsap.utils.toArray<HTMLElement>(".rc-reel-item", root);
      const center = items[CENTER];
      const others = items.filter((el) => el !== center);
      const faces = gsap.utils.toArray<HTMLElement>(".rc-reel-face", root);
      const leds = gsap.utils.toArray<HTMLElement>(".rc-reel-led", root);
      let tl: gsap.core.Timeline | null = null;
      let loop: gsap.core.Tween | null = null;
      let io: IntersectionObserver | null = null;

      // Phones: once the cards have fanned out, the row keeps gliding
      // sideways as an endless loop, so every card passes through view.
      // Each card wraps from the left edge back round to the right.
      const startLoop = () => {
        if (!window.matchMedia("(max-width: 767px)").matches) return;
        const list = root.querySelector("ul")!;
        const gap = parseFloat(getComputedStyle(list).columnGap) || 12;
        const total = items.reduce((sum, el) => sum + el.offsetWidth + gap, 0);
        // Measured once (transforms are clear at this point), never per frame.
        const wraps = new Map(
          items.map((el) => {
            const left = el.getBoundingClientRect().left;
            return [el, gsap.utils.wrap(-left - el.offsetWidth, total - left - el.offsetWidth)] as const;
          })
        );
        loop = gsap.to(items, {
          x: `-=${total}`,
          duration: total / 42,
          ease: "none",
          repeat: -1,
          modifiers: { x: (x: string, target: HTMLElement) => `${wraps.get(target)!(parseFloat(x))}px` },
        });
        io = new IntersectionObserver(([e]) => (e.isIntersecting ? loop?.play() : loop?.pause()));
        io.observe(root);
      };
      // Hold every card invisible until the shuffle has measured and starts.
      gsap.set(items, { opacity: 0 });

      const play = () => {
        const c = center.getBoundingClientRect();
        const cx = c.left + c.width / 2;

        tl = gsap.timeline({
          delay: 0.1,
          onComplete: () => {
            gsap.set(items, { clearProps: "transform,opacity" });
            startLoop();
          },
        });

        // Stage 0: the four side cards wait, stacked behind the centre card.
        tl.set(others, {
          x: (_i, el: HTMLElement) => {
            const r = el.getBoundingClientRect();
            return cx - (r.left + r.width / 2);
          },
          scale: 0.7,
          opacity: 0,
        }).set(center, { scale: 0.55, opacity: 0 });

        // 1. Shuffle: cycle the marks CUTS times, each gap a little longer
        //    than the last (eased), so it reads as a reel winding down.
        let t = 0.12;
        for (let k = 0; k < CUTS; k++) {
          const face = faces[k % faces.length];
          const prev = k > 0 ? faces[(k - 1) % faces.length] : null;
          tl.set(face, { opacity: 1 }, t);
          if (prev && prev !== face) tl.set(prev, { opacity: 0 }, t);
          t += gsap.utils.interpolate(GAP_FAST, GAP_SLOW, (k / (CUTS - 1)) ** 2);
        }
        const landed = t;
        tl.to(center, { opacity: 1, duration: 0.2 }, 0).to(center, { scale: 0.88, duration: landed, ease: "power2.inOut" }, 0);

        // 2. Settle on the capsule.
        tl.set(faces[(CUTS - 1) % faces.length], { opacity: 0 }, landed).to(
          center,
          { scale: 1, duration: 0.75, ease: "back.out(1.7)" },
          landed
        );

        // 3. Fan out, nearest pair first.
        tl.to(
          others,
          {
            x: 0,
            scale: 1,
            opacity: 1,
            duration: 1.3,
            ease: "expo.out",
            stagger: { each: 0.09, from: "center" },
          },
          landed + 0.25
        ).fromTo(leds, { opacity: 0.15 }, { opacity: 1, duration: 0.12, stagger: 0.07 }, landed + 0.7);
      };

      // Measure only once the cards have real size (a hidden or still-streaming
      // layout reports 0, which would fan the cards out from the wrong point).
      const ro = new ResizeObserver(() => {
        if (!tl && center.offsetWidth) play();
      });
      ro.observe(center);

      return () => {
        ro.disconnect();
        io?.disconnect();
        loop?.kill();
      };
    },
    { scope: stage, dependencies: [ready] }
  );

  return (
    <div
      ref={stage}
      role="region"
      aria-label="Mantissa brand marks"
      className="rc-reel w-full overflow-clip py-4 md:-my-8 md:py-12 [--reel-h:clamp(190px,30vh,340px)]"
    >
      <ul className="flex items-center justify-center gap-[clamp(0.75rem,1.6vw,1.5rem)]">
        {CARDS.map((card, i) => {
          const isCenter = i === CENTER;
          return (
            <li
              key={card.key}
              aria-label={card.label}
              className="rc-reel-item @container shrink-0"
              style={{
                aspectRatio: card.aspect,
                height: isCenter ? "calc(var(--reel-h) * 1.14)" : "var(--reel-h)",
              }}
            >
              <div
                className={cn(
                  "rc-reel-card relative flex h-full items-center justify-center overflow-clip rounded-[1.25rem] ring-1 ring-rc-almond/10",
                  isCenter && "shadow-rc-preview"
                )}
                style={{ backgroundColor: card.ground }}
              >
                {isCenter ? (
                  <>
                    <PillMascot className="aspect-square h-[60%]" />
                    {SHUFFLE.map((f, n) => (
                      <div
                        key={n}
                        aria-hidden="true"
                        className="rc-reel-face pointer-events-none absolute inset-0 flex items-center justify-center opacity-0"
                        style={{ backgroundColor: f.ground }}
                      >
                        <Image src={f.src} alt="" width={320} height={160} className="h-auto" style={{ width: f.w }} />
                      </div>
                    ))}
                  </>
                ) : (
                  card.face
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
