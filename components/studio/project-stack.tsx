"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react";
import { CASE_STUDIES } from "@/lib/studio-data";
import { StudyArt, STUDY_GROUND } from "@/components/studio/study-art";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { rememberMorph } from "@/lib/route-morph";
import { cn } from "@/lib/utils";

const N = CASE_STUDIES.length;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * /work: scroll mask stack.
 *
 * The section is N screens tall and its inner frame sticks to the viewport.
 * Each project is a full-screen layer. As you scroll, the next one grows out
 * of a rounded mask from the centre of the screen and covers the last, its
 * image settling from a slight zoom, while the layer underneath sinks back
 * and dims. Scrolling snaps to whole projects. The whole layer is the link,
 * so clicking morphs it into the case study cover.
 *
 * Without JS, or with reduced motion, `.is-live` is never added and the
 * layers are simply a vertical list of large cards (see .rc-stack in CSS).
 */
export function ProjectStack() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    el.classList.add("is-live");
    const layers = gsap.utils.toArray<HTMLElement>(".rc-stack-layer", el);
    const sinks = layers.map((l) => l.querySelector<HTMLElement>("[data-sink]")!);
    const imgs = layers.map((l) => l.querySelector<HTMLElement>("[data-zoom]")!);
    const shades = layers.map((l) => l.querySelector<HTMLElement>("[data-shade]")!);

    const tl = gsap.timeline({ defaults: { ease: "none" } });
    gsap.set(layers.slice(1), { clipPath: "inset(50% 50% 50% 50% round 2rem)" });
    for (let i = 1; i < N; i++) {
      const at = i - 1;
      tl.to(layers[i], { clipPath: "inset(0% 0% 0% 0% round 0rem)", ease: "power2.inOut", duration: 1 }, at)
        .fromTo(imgs[i], { scale: 1.3 }, { scale: 1, ease: "power2.out", duration: 1 }, at)
        .fromTo(layers[i].querySelector("[data-caption]"), { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, ease: "power2.out", duration: 0.5 }, at + 0.5)
        .to(sinks[i - 1], { scale: 0.88, ease: "power2.inOut", duration: 1 }, at)
        .to(shades[i - 1], { opacity: 0.7, ease: "power2.inOut", duration: 1 }, at);
    }

    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      animation: tl,
      scrub: 0.6,
      snap: { snapTo: 1 / (N - 1), duration: { min: 0.25, max: 0.7 }, delay: 0.08, ease: "power2.inOut" },
      onUpdate: (self) => setActive(Math.round(self.progress * (N - 1))),
    });

    return () => {
      st.kill();
      tl.kill();
      el.classList.remove("is-live");
      gsap.set([...layers, ...sinks, ...imgs, ...shades], { clearProps: "all" });
      layers.forEach((l) => gsap.set(l.querySelector("[data-caption]"), { clearProps: "all" }));
    };
  }, []);

  const goTo = (i: number) => {
    const el = root.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (span * i) / (N - 1), behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <section ref={root} aria-label="Case studies" className="rc-stack relative" style={{ "--n": N } as React.CSSProperties}>
      <div className="rc-stack-pin">
        {CASE_STUDIES.map((s, i) => (
          <article key={s.slug} className="rc-stack-layer" style={{ zIndex: i + 1 }}>
            <div data-sink className="absolute inset-0 origin-center">
              <Link
                href={`/work/${s.slug}`}
                onClick={(e) => rememberMorph(s.slug, e.currentTarget.querySelector("[data-morph-src]"))}
                className="group absolute inset-0 block focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-rc-blue"
                aria-label={`${s.shortTitle}: open the case study`}
              >
                <div data-morph-src className="absolute inset-0 overflow-clip" style={{ backgroundColor: STUDY_GROUND[s.slug] }}>
                  <div data-zoom className="@container absolute inset-0 origin-center">
                    <StudyArt study={s} priority={i === 0} />
                  </div>
                </div>
                {/* Legibility: a night gradient under the caption */}
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-rc-night from-30% via-rc-night/80 via-50% to-transparent to-80%" />
                <div data-caption className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-4 pb-10 sm:px-6 sm:pb-14 lg:px-8">
                  <p className="text-sm tabular-nums text-rc-foil">
                    {pad(i + 1)} / {pad(N)}, {s.category}
                  </p>
                  <h2 className="mt-3 max-w-4xl font-heading text-[clamp(2.25rem,6.5vw,6rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-rc-paper">
                    {s.shortTitle}
                  </h2>
                  <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                    <p className="max-w-xl text-base leading-relaxed text-rc-almond/90">{s.glance.outcome}</p>
                    <span className="inline-flex items-center gap-2 rounded-full bg-rc-almond py-1.5 pl-4 pr-1.5 text-sm font-medium text-rc-night transition-colors duration-200 group-hover:bg-rc-paper">
                      Open case study
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rc-night/10 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                        <ArrowUpRight className="h-4 w-4" weight="bold" />
                      </span>
                    </span>
                  </div>
                </div>
              </Link>
              <div data-shade aria-hidden="true" className="pointer-events-none absolute inset-0 bg-rc-night opacity-0" />
            </div>
          </article>
        ))}

        {/* Progress: one light per project, click to jump */}
        <nav aria-label="Jump to project" className="rc-stack-rail">
          <ol className="flex flex-col gap-2">
            {CASE_STUDIES.map((s, i) => (
              <li key={s.slug}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Show ${s.shortTitle}`}
                  aria-current={i === active}
                  className="group flex h-6 w-6 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-rc-blue"
                >
                  <span
                    className={cn(
                      "w-1.5 rounded-[2px] transition-all duration-300",
                      i === active ? "h-5 bg-rc-foil" : i < active ? "h-2.5 bg-rc-almond/60" : "h-2.5 bg-rc-almond/25 group-hover:bg-rc-almond/60"
                    )}
                  />
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
