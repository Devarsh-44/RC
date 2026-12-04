"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "@phosphor-icons/react";
import { CASE_STUDIES, type CaseStudy } from "@/lib/studio-data";
import { StudyArt, STUDY_GROUND } from "@/components/studio/study-art";
import { gsap, Observer, useGSAP } from "@/lib/gsap";
import { flood } from "@/lib/flood";

const N = CASE_STUDIES.length;
const pad = (n: number) => String(n).padStart(2, "0");

/** Portrait image for a card: the project's phone capture, else its cover. */
function cardImage(s: CaseStudy) {
  const phone = s.screens?.find((x) => x.phone)?.phone;
  return phone ?? s.cover;
}

/**
 * /work: the case studies on a wheel.
 *
 * Cards sit on a large circle whose centre is far below the screen. The one
 * in focus stands upright in the middle; the others tilt away along the arc.
 * The section pins while you scroll and the scroll turns the wheel, snapping
 * to each card. Dragging, the arrow keys and clicking a side card turn it too
 * (they move the scroll, so there is one source of truth).
 *
 * Performance: one number (`p`, the card in focus) drives everything; each
 * frame writes only `transform` on five elements, nothing that reflows.
 * Without motion the cards are a plain horizontal row.
 */
export function WorkWheel() {
  const root = useRef<HTMLElement>(null);
  const router = useRouter();
  const [active, setActive] = useState(0);
  const goTo = useRef<(i: number) => void>(() => {});

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = root.current!;
        el.classList.add("is-live");
        const stage = el.querySelector<HTMLElement>(".ww-stage")!;
        const cards = gsap.utils.toArray<HTMLElement>(".ww-card", el);
        const caption = el.querySelector<HTMLElement>(".ww-caption")!;

        let R = 0;
        let step = 0; // radians between neighbours
        const measure = () => {
          const W = stage.clientWidth;
          const w = cards[0].offsetWidth;
          R = Math.max(W * 0.95, 900);
          step = 2 * Math.asin(Math.min(0.9, (w * 1.18) / (2 * R)));
        };
        measure();

        const state = { p: 0 };
        let shown = -1;
        const render = () => {
          for (let i = 0; i < cards.length; i++) {
            const a = (i - state.p) * step;
            const card = cards[i];
            if (Math.abs(a) > Math.PI / 2.2) {
              card.style.visibility = "hidden";
              continue;
            }
            card.style.visibility = "visible";
            const x = R * Math.sin(a);
            const y = R * (1 - Math.cos(a));
            card.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), ${y.toFixed(1)}px, 0) rotate(${((a * 180) / Math.PI).toFixed(2)}deg)`;
            card.style.zIndex = String(100 - Math.round(Math.abs(i - state.p) * 10));
          }
          const idx = Math.round(state.p);
          if (idx !== shown) {
            shown = idx;
            setActive(idx);
            gsap.fromTo(caption.children, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: "expo.out", stagger: 0.05, overwrite: true });
          }
        };

        const spin = gsap.to(state, {
          p: N - 1,
          ease: "none",
          onUpdate: render,
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${(N - 1) * window.innerHeight * 0.55}`,
            pin: true,
            scrub: 0.5,
            // inertia off: always settle on the nearest card, never fling past several
            snap: { snapTo: 1 / (N - 1), inertia: false, duration: { min: 0.25, max: 0.6 }, delay: 0.08, ease: "power2.inOut" },
            invalidateOnRefresh: true,
            onRefresh: () => {
              measure();
              render();
            },
          },
        });
        render();

        // Everything else turns the wheel by moving the scroll.
        const st = spin.scrollTrigger!;
        const scrollFor = (i: number) => st.start + ((st.end - st.start) * i) / (N - 1);
        goTo.current = (i: number) => window.scrollTo({ top: scrollFor(Math.max(0, Math.min(N - 1, i))), behavior: "smooth" });

        const onKey = (e: KeyboardEvent) => {
          if (!st.isActive) return;
          if (e.key === "ArrowRight") goTo.current(Math.round(state.p) + 1);
          if (e.key === "ArrowLeft") goTo.current(Math.round(state.p) - 1);
        };
        window.addEventListener("keydown", onKey);

        const drag = Observer.create({
          target: stage,
          type: "pointer,touch",
          dragMinimum: 6,
          onDrag: (self) => window.scrollBy(0, -(self.deltaX ?? 0) * 2.2),
        });

        return () => {
          window.removeEventListener("keydown", onKey);
          drag.kill();
          el.classList.remove("is-live");
          cards.forEach((c) => {
            c.style.transform = "";
            c.style.visibility = "";
            c.style.zIndex = "";
          });
          goTo.current = () => {};
        };
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  const open = (s: CaseStudy, i: number, e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    // A side card comes to the middle first; the one in focus opens.
    const live = root.current?.classList.contains("is-live");
    if (live && i !== active) return goTo.current(i);
    flood(s.accent.bg, e.clientX || innerWidth / 2, e.clientY || innerHeight / 2, () => router.push(`/work/${s.slug}`));
  };

  const study = CASE_STUDIES[active];

  return (
    <section ref={root} aria-label="Case studies" className="ww relative overflow-clip bg-rc-paper">
      <div className="ww-pin relative flex min-h-[100svh] flex-col">
        <div className="mx-auto w-full max-w-6xl px-4 pt-28 sm:px-6 lg:px-8">
          <h1 className="font-heading text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-none tracking-[-0.045em] text-rc-night">Case studies</h1>
          <p className="mt-2 text-sm text-rc-blue-700">Scroll, drag or use the arrow keys to turn the wheel.</p>
        </div>

        <div className="ww-stage relative mt-6 flex-1 touch-pan-y">
          <ul className="ww-track flex gap-4 overflow-x-auto px-4 pb-6 [scrollbar-width:none]">
            {CASE_STUDIES.map((s, i) => {
              const img = cardImage(s);
              return (
                <li key={s.slug} className="ww-card shrink-0 will-change-transform">
                  <Link
                    href={`/work/${s.slug}`}
                    data-flood
                    draggable={false}
                    onClick={(e) => open(s, i, e)}
                    aria-label={`${s.shortTitle}${i === active ? ", open the case study" : ""}`}
                    className="group relative block h-full overflow-clip bg-rc-deep shadow-[0_30px_60px_-30px_rgba(31,42,54,0.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue"
                    style={{ backgroundColor: STUDY_GROUND[s.slug] }}
                  >
                    {img ? (
                      <Image src={img.src} alt="" fill sizes="(min-width: 1024px) 24vw, 60vw" draggable={false} className="select-none object-cover object-top" />
                    ) : (
                      <div className="@container absolute inset-0">
                        <StudyArt study={s} />
                      </div>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div aria-live="polite" className="ww-caption pointer-events-none absolute inset-x-0 bottom-[5svh] z-[200] flex flex-col items-center text-center">
            <p className="font-heading text-[clamp(1.5rem,2.6vw,2.25rem)] font-medium tracking-[-0.03em] text-rc-night">{study.shortTitle}</p>
            <p className="mt-1 text-base tabular-nums text-rc-deep">
              ({pad(active + 1)}/{pad(N)})
            </p>
            <Link
              href={`/work/${study.slug}`}
              className="pointer-events-auto mt-2 inline-flex min-h-11 items-center gap-1.5 px-3 text-sm text-rc-night underline decoration-rc-night/30 underline-offset-4 hover:decoration-rc-night focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue"
            >
              View case study
              <ArrowUpRight className="h-3.5 w-3.5" weight="bold" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
