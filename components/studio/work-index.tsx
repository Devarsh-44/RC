"use client";

import { useEffect, useState } from "react";
import { rememberMorph } from "@/lib/route-morph";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { useReducedMotion } from "@/lib/still";
import { ArrowUpRight, LockSimple } from "@phosphor-icons/react";
import { CASE_STUDIES, STUDIO_INFO, type CaseStudy } from "@/lib/studio-data";
import { RevealBlock } from "@/components/studio/motion-primitives";
import { StudyArt, STUDY_GROUND } from "@/components/studio/study-art";
import { cn } from "@/lib/utils";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];
type View = "grid" | "list";

const pad = (n: number) => String(n).padStart(2, "0");

/* ------------------------------------------------------------------ */
/* Grid tile                                                           */
/* ------------------------------------------------------------------ */

function WorkTile({
  study,
  index,
  lead = false,
}: {
  study: CaseStudy;
  index: number;
  lead?: boolean;
}) {
  return (
    <Link
      href={`/work/${study.slug}`}
      onClick={(e) => rememberMorph(study.slug, e.currentTarget.querySelector("[data-morph-src]"))}
      className="group block rounded-[1.25rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rc-blue focus-visible:ring-offset-4 focus-visible:ring-offset-rc-night"
    >
        <div
          data-morph-src
          className={cn(
            "@container relative w-full overflow-hidden rounded-[1.25rem] ring-1 ring-rc-almond/10",
            // Real screenshots fill the frame; drawn posters sit centred on their ground.
            study.cover ? "aspect-[16/10] lg:aspect-[16/9]" : lead ? "aspect-[3/2] lg:aspect-[2.25/1]" : "aspect-[3/2]"
          )}
          style={{ backgroundColor: STUDY_GROUND[study.slug] }}
        >
          {/* Art scales gently on hover (desktop only via rc-tile-art) */}
          <div className="rc-tile-art absolute inset-0">
            <div
              className={cn(
                "@container absolute inset-y-0 left-1/2 -translate-x-1/2",
                lead && !study.cover ? "w-full lg:w-[66.6%]" : "w-full"
              )}
            >
              <StudyArt study={study} />
            </div>
          </div>
        </div>

      {/* Caption: Graphic-Hunters-style title / subtitle / tags */}
      <div className="mt-5 grid grid-cols-[auto_1fr_auto] items-baseline gap-x-4 gap-y-1.5">
        <span className="text-sm text-rc-blue-300/70">
          {pad(index + 1)}
        </span>
        <h3
          className={cn(
            "font-heading font-semibold tracking-[-0.025em] text-rc-paper transition-colors duration-300 group-hover:text-rc-almond",
            lead ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
          )}
        >
          {study.shortTitle}
        </h3>
        <span className="text-sm text-rc-blue-300">
          {study.year}
        </span>
        <span />
        <p className="col-span-2 max-w-xl text-sm leading-relaxed text-rc-blue-300">
          {study.summary}
        </p>
        <span />
        <p className="col-span-2 text-sm text-rc-foil">
          {study.tags.join(" / ")}
        </p>
      </div>
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* List view with cursor-following preview                             */
/* ------------------------------------------------------------------ */

function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return fine;
}

export function WorkList() {
  const reduce = useReducedMotion();
  const finePointer = useFinePointer();
  const [active, setActive] = useState<CaseStudy | null>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 30, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 30, mass: 0.6 });

  const showPreview = finePointer && !reduce;

  return (
    <div
      className="relative"
      onPointerMove={(e) => {
        x.set(e.clientX);
        y.set(e.clientY);
      }}
      onPointerLeave={() => setActive(null)}
    >
      <ul className="group/list border-t border-rc-almond/14">
        {CASE_STUDIES.map((study, i) => (
          <li key={study.slug}>
            <Link
              href={`/work/${study.slug}`}
              onPointerEnter={() => setActive(study)}
              onFocus={() => setActive(study)}
              onBlur={() => setActive(null)}
              className="group/row grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 border-b border-rc-almond/14 py-6 transition-opacity duration-300 focus-visible:outline-none focus-visible:bg-rc-almond/5 sm:grid-cols-[3rem_1.4fr_1fr_auto_2.5rem] sm:py-8 [@media(hover:hover)]:group-hover/list:opacity-40 [@media(hover:hover)]:hover:!opacity-100"
            >
              <span className="text-sm text-rc-blue-300/70">
                {pad(i + 1)}
              </span>
              <span className="font-heading text-2xl font-semibold tracking-[-0.03em] text-rc-paper transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] sm:text-4xl [@media(hover:hover)]:group-hover/row:translate-x-2">
                {study.shortTitle}
              </span>
              <span className="hidden text-sm text-rc-foil sm:block">
                {study.tags.join(" / ")}
              </span>
              <span className="text-sm text-rc-blue-300">
                {study.year}
              </span>
              <span className="hidden h-10 w-10 items-center justify-center rounded-full border border-rc-almond/20 text-rc-almond transition-[background-color,color,transform] duration-300 group-hover/row:-rotate-45 group-hover/row:bg-rc-almond group-hover/row:text-rc-night sm:flex">
                <ArrowUpRight className="h-4 w-4 rotate-45" weight="bold" />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {showPreview && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-30"
          style={{ x: sx, y: sy }}
        >
          <AnimatePresence>
            {active && (
              <motion.div
                key="preview"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.28, ease: EASE_OUT }}
                className="relative -translate-x-1/2 -translate-y-[115%] overflow-hidden rounded-2xl shadow-rc-preview ring-1 ring-rc-almond/15"
                style={{ width: 360, aspectRatio: "3 / 2" }}
              >
                <AnimatePresence initial={false}>
                  <motion.div
                    key={active.slug}
                    initial={{ clipPath: "inset(100% 0 0 0)" }}
                    animate={{ clipPath: "inset(0% 0 0 0)" }}
                    exit={{ opacity: 1 }}
                    transition={{ duration: 0.45, ease: EASE_OUT }}
                    className="@container absolute inset-0"
                    style={{ backgroundColor: STUDY_GROUND[active.slug] }}
                  >
                    <StudyArt study={active} />
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                              */
/* ------------------------------------------------------------------ */

export function WorkIndex() {
  const [view, setView] = useState<View>("grid");
  const reduce = useReducedMotion();
  const [lead, ...rest] = CASE_STUDIES;

  return (
    <section id="work" className="relative bg-rc-night px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <RevealBlock className="mb-12 flex flex-col gap-8 border-b border-rc-almond/14 pb-8 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-4xl tracking-[-0.04em] text-rc-paper sm:text-6xl">
              Work<span className="text-rc-blue">.</span>{" "}
              <sup className="align-super font-mono text-base font-normal tracking-normal text-rc-blue-300 sm:text-lg">
                ({pad(CASE_STUDIES.length)})
              </sup>
            </h2>
          </div>

          <div className="flex items-center justify-between gap-6 sm:justify-end">
            <p className="max-w-[16rem] text-sm leading-relaxed text-rc-blue-300">
              Brand, product and web. Every project designed and built in-house.
            </p>
            <div
              role="tablist"
              aria-label="Work layout"
              className="relative flex shrink-0 rounded-full bg-rc-deep/70 p-1 ring-1 ring-rc-almond/12"
            >
              {(["grid", "list"] as const).map((v) => (
                <button
                  key={v}
                  role="tab"
                  type="button"
                  aria-selected={view === v}
                  onClick={() => setView(v)}
                  className={cn(
                    "relative z-10 cursor-pointer rounded-full px-4 py-1.5 text-sm transition-colors duration-200",
                    view === v ? "text-rc-night" : "text-rc-blue-300 hover:text-rc-paper"
                  )}
                >
                  {view === v && (
                    <motion.span
                      layoutId="work-view-pill"
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-full bg-rc-almond"
                    />
                  )}
                  {v}
                </button>
              ))}
            </div>
          </div>
        </RevealBlock>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={view}
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
          >
            {view === "grid" ? (
              <div className="grid grid-cols-1 gap-x-8 gap-y-16 md:grid-cols-2">
                <RevealBlock className="md:col-span-2">
                  <WorkTile study={lead} index={0} lead />
                </RevealBlock>
                {rest.map((study, i) => (
                  <RevealBlock
                    key={study.slug}
                    delay={(i % 2) * 0.08}
                    className={cn(i % 2 === 1 && "md:mt-24")}
                  >
                    <WorkTile study={study} index={i + 1} />
                  </RevealBlock>
                ))}
              </div>
            ) : (
              <WorkList />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Private commissions — a quiet hairline row, not another card */}
        <RevealBlock className="mt-20">
          <a
            href={`mailto:${STUDIO_INFO.email}?subject=${encodeURIComponent(
              "Request walkthrough of active Mantissa commissions"
            )}`}
            className="group flex flex-col gap-4 border-y border-rc-almond/14 py-7 focus-visible:outline-none focus-visible:bg-rc-almond/5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-rc-almond/20 text-rc-foil">
                <LockSimple className="h-4 w-4" weight="bold" />
              </span>
              <div>
                <p className="font-heading text-lg font-semibold text-rc-paper">
                  More client work is underway, under NDA.
                </p>
                <p className="text-sm text-rc-blue-300">Private walkthroughs on request.</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-2 text-sm text-rc-almond">
              Request a walkthrough
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" weight="bold" />
            </span>
          </a>
        </RevealBlock>
      </div>
    </section>
  );
}
