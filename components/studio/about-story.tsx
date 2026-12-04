"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ABOUT, STUDIO_INFO } from "@/lib/studio-data";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/**
 * About: the founder's story.
 *  - The plate (canvas-design artwork) is unmasked bottom-up as it enters
 *    and settles from a slight zoom.
 *  - The statement "reads itself": each word brightens as you scroll past.
 *  - A foil rule draws down the timeline in step with scroll.
 * All copy is server-rendered and readable without JS. The plate is never
 * cropped at rest (its caption sits near the bottom edge).
 */
export function AboutStory() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        ".about-plate",
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.4,
          ease: "power4.inOut",
          scrollTrigger: { trigger: ".about-plate", start: "top 80%" },
        }
      );
      // Settle-in: the plate lands as it is unmasked, and rests uncropped.
      gsap.from(".about-plate-img", {
        scale: 1.12,
        duration: 1.8,
        ease: "expo.out",
        scrollTrigger: { trigger: ".about-plate", start: "top 80%" },
      });

      const split = SplitText.create(".about-statement", { type: "words" });
      gsap.fromTo(
        split.words,
        { opacity: 0.16 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: "none",
          scrollTrigger: { trigger: ".about-statement", start: "top 75%", end: "bottom 45%", scrub: true },
        }
      );

      gsap.fromTo(
        ".about-rule",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: ".about-timeline", start: "top 70%", end: "bottom 60%", scrub: true },
        }
      );
      gsap.utils.toArray<HTMLElement>(".about-step").forEach((step) => {
        gsap.from(step, {
          opacity: 0,
          x: 24,
          duration: 0.9,
          scrollTrigger: { trigger: step, start: "top 82%" },
        });
      });

      return () => split.revert();
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      id="about"
      aria-labelledby="about-title"
      className="relative bg-rc-night px-4 py-24 sm:px-6 sm:py-36 lg:px-8"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
        {/* Plate + facts (sticky on desktop) */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <figure>
              <div className="about-plate relative aspect-[4/5] overflow-clip rounded-[1.25rem] ring-1 ring-rc-almond/10">
                <Image
                  src="/about/plate-01.png"
                  alt="An abstract plate: an even field of data points that bends into a single champagne racing line."
                  fill
                  sizes="(min-width: 1024px) 420px, 100vw"
                  className="about-plate-img object-cover"
                />
              </div>
              <figcaption className="mt-3 text-sm text-rc-blue-300">
                Plate 01, signal into form. Made for this page.
              </figcaption>
            </figure>

            <dl className="mt-8 divide-y divide-rc-almond/12 border-y border-rc-almond/12">
              {ABOUT.facts.map((fact) => (
                <div key={fact.label} className="grid grid-cols-[7rem_1fr] gap-4 py-3.5 text-sm">
                  <dt className="text-rc-blue-300">{fact.label}</dt>
                  <dd className="text-rc-paper">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Story */}
        <div className="lg:col-span-7">
          <h2
            id="about-title"
            className="font-heading text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-rc-paper sm:text-6xl"
          >
            From data to design.
          </h2>

          <p className="about-statement mt-10 font-heading text-2xl font-medium leading-[1.35] tracking-[-0.02em] text-rc-paper sm:text-[2rem]">
            {ABOUT.statement}
          </p>

          <p className="mt-8 max-w-xl text-lg leading-relaxed text-rc-blue-300">{ABOUT.why}</p>

          <ol className="about-timeline relative mt-16 space-y-10 pl-8">
            <span aria-hidden="true" className="absolute inset-y-1 left-[5px] w-px bg-rc-almond/12" />
            <span aria-hidden="true" className="about-rule absolute inset-y-1 left-[5px] w-px origin-top bg-rc-foil" />
            {ABOUT.timeline.map((item) => (
              <li key={item.when} className="about-step relative">
                <span aria-hidden="true" className="absolute -left-8 top-1.5 h-[11px] w-[11px] rounded-full border border-rc-foil bg-rc-night" />
                <p className="font-heading text-lg font-semibold text-rc-almond">{item.when}</p>
                <p className="mt-1 max-w-lg text-base leading-relaxed text-rc-blue-300">{item.what}</p>
              </li>
            ))}
          </ol>

          <div className="mt-14 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-rc-almond/12 pt-6">
            <p className="font-heading text-base font-semibold text-rc-paper">
              {STUDIO_INFO.founder}, founder
            </p>
            <Link
              href="/about"
              className="rc-pressable inline-flex items-center rounded-full bg-rc-almond px-5 py-2 text-sm font-medium text-rc-night hover:bg-rc-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue"
            >
              Read the full story
            </Link>
            <a
              href={STUDIO_INFO.portfolio}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-rc-blue-300 underline decoration-rc-blue/50 underline-offset-4 transition-colors hover:text-rc-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue"
            >
              Personal portfolio
            </a>
            <a
              href={STUDIO_INFO.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-rc-blue-300 underline decoration-rc-blue/50 underline-offset-4 transition-colors hover:text-rc-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
