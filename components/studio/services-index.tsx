"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus } from "@phosphor-icons/react";
import { CAPABILITIES, DESK_NOTES } from "@/lib/studio-data";
import { RevealBlock } from "@/components/studio/motion-primitives";
import { cn } from "@/lib/utils";

const EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];
const pad = (n: number) => String(n).padStart(2, "0");

/** Small CSS-only specimens, one per service (zero image weight). */
function ServiceSpecimen({ index }: { index: number }) {
  if (index === 0) {
    const chips = ["var(--rc-night)", "var(--rc-deep)", "var(--rc-blue)", "var(--rc-almond)", "var(--rc-paper)", "var(--rc-foil)"];
    return (
      <div className="flex h-full flex-col justify-between bg-rc-night p-5">
        <Image src="/brand/rcintel-signature-foil-for-dark.svg" alt="" width={140} height={60} className="h-12 w-auto self-start" />
        <div className="flex gap-1.5">
          {chips.map((c) => (
            <span key={c} className="h-8 flex-1 rounded-md ring-1 ring-white/10" style={{ backgroundColor: c }} />
          ))}
        </div>
      </div>
    );
  }
  if (index === 1) {
    return (
      <div className="flex h-full flex-col gap-2 bg-rc-paper p-5">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-2 w-2 rounded-full bg-rc-deep/20" />
          ))}
          <span className="ml-2 h-2 flex-1 rounded-full bg-rc-deep/10" />
        </div>
        <div className="grid flex-1 grid-cols-[1fr_2fr] gap-2">
          <div className="space-y-1.5 rounded-md bg-rc-deep/8 p-2">
            {[80, 60, 70, 50].map((w, i) => (
              <span key={i} className="block h-1.5 rounded-full bg-rc-deep/25" style={{ width: `${w}%` }} />
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <span className="h-1/2 rounded-md bg-rc-blue/35" />
            <div className="grid flex-1 grid-cols-2 gap-2">
              <span className="rounded-md bg-rc-almond" />
              <span className="rounded-md bg-rc-night" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (index === 2) {
    const steps = [4, 8, 12, 16, 24, 32];
    return (
      <div className="flex h-full flex-col justify-between bg-rc-deep p-5 text-xs text-rc-almond">
        <span className="text-rc-blue-300">space.scale</span>
        <div className="flex items-end gap-2">
          {steps.map((s) => (
            <div key={s} className="flex flex-col items-center gap-1.5">
              <span className="block rounded-sm bg-rc-foil" style={{ width: 10, height: s * 2 }} />
              <span>{s}</span>
            </div>
          ))}
        </div>
        <span className="text-rc-blue-300">--ease-out: cubic-bezier(.23,1,.32,1)</span>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col justify-between bg-rc-ink p-5 text-xs text-rc-blue-300">
      <span>Sector times, live</span>
      <svg viewBox="0 0 200 60" className="w-full" aria-hidden="true">
        <polyline points="0,44 20,40 40,42 60,30 80,34 100,22 120,26 140,18 160,24 180,12 200,16" fill="none" style={{ stroke: "var(--rc-blue)" }} strokeWidth="2" />
        <polyline points="0,50 20,48 40,49 60,44 80,46 100,40 120,42 140,36 160,40 180,32 200,34" fill="none" style={{ stroke: "var(--rc-foil)" }} strokeWidth="1.5" strokeDasharray="3 4" />
      </svg>
      <div className="flex justify-between text-rc-paper">
        <span>S1 28.4</span>
        <span>S2 31.9</span>
        <span>S3 24.1</span>
      </div>
    </div>
  );
}

export function ServicesIndex() {
  const [open, setOpen] = useState<number | null>(0);
  const reduce = useReducedMotion();

  return (
    <section
      id="capabilities"
      className="relative rc-grid-light bg-rc-paper px-4 py-24 text-rc-night sm:px-6 sm:py-32 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <RevealBlock className="mb-12 grid grid-cols-1 gap-6 border-b border-rc-deep/15 pb-8 sm:mb-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 className="font-heading text-4xl font-semibold leading-[1.02] tracking-[-0.04em] sm:text-6xl">
              Design and code,
              <br />
              one pair of hands.
            </h2>
          </div>
          <p className="text-base leading-relaxed text-rc-deep/80 lg:col-span-5">
            Brand identity, product UI/UX, design systems and data-heavy interfaces, carried from Figma to production without handoff loss.
          </p>
        </RevealBlock>

        <ul className="border-t border-rc-deep/15">
          {CAPABILITIES.map((cap, i) => {
            const isOpen = open === i;
            const panelId = `service-panel-${i}`;
            return (
              <li key={cap.title} className="border-b border-rc-deep/15">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="group grid w-full cursor-pointer grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-7 text-left focus-visible:outline-none focus-visible:bg-rc-deep/5 sm:grid-cols-[4rem_1fr_auto_auto] sm:py-9"
                >
                  <span className="text-sm text-rc-blue-700">
                    {pad(i + 1)}
                  </span>
                  <span
                    className={cn(
                      "font-heading text-2xl font-semibold tracking-[-0.03em] transition-[color,transform] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] sm:text-4xl lg:text-5xl",
                      isOpen ? "text-rc-night" : "text-rc-night/55 group-hover:text-rc-night [@media(hover:hover)]:group-hover:translate-x-1.5"
                    )}
                  >
                    {cap.title}
                  </span>
                  <span className="hidden text-sm text-rc-deep/60 md:block">
                    {cap.scope}
                  </span>
                  <span
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full border transition-[transform,background-color,color,border-color] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]",
                      isOpen
                        ? "rotate-45 border-rc-night bg-rc-night text-rc-paper"
                        : "border-rc-deep/25 text-rc-night group-hover:border-rc-night"
                    )}
                  >
                    <Plus className="h-4 w-4" weight="bold" />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      key="panel"
                      initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                      exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-1 gap-8 pb-10 sm:pl-[5rem] lg:grid-cols-12">
                        <ul className="space-y-2 lg:col-span-3">
                          {cap.deliverables.map((d) => (
                            <li key={d} className="flex items-center gap-2.5 text-sm font-medium text-rc-night">
                              <span className="h-1.5 w-1.5 rounded-full bg-rc-blue" />
                              {d}
                            </li>
                          ))}
                        </ul>
                        <p className="text-base leading-relaxed text-rc-deep/80 lg:col-span-5">
                          {cap.description}
                        </p>
                        <div className="aspect-[4/3] overflow-hidden rounded-xl ring-1 ring-rc-deep/12 lg:col-span-4">
                          <ServiceSpecimen index={i} />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>

        {/* Principles — Graphic-Hunters "core values" rhythm */}
        <div className="mt-20 grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-8">
          {DESK_NOTES.map((note, i) => (
            <RevealBlock key={note.title} delay={i * 0.06} className="border-t border-rc-deep/20 pt-5">
              <p className="text-sm text-rc-blue-700">
                Principle {pad(i + 1)}
              </p>
              <h3 className="mt-3 font-heading text-lg font-semibold text-rc-night">{note.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-rc-deep/78">{note.body}</p>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}
