"use client";

import { useRef, useState } from "react";
import { rememberMorph } from "@/lib/route-morph";
import { MorphTarget } from "@/components/studio/morph-target";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight } from "@phosphor-icons/react";
import { STUDIO_INFO, type CaseStudy } from "@/lib/studio-data";
import { StudyArt, STUDY_GROUND } from "@/components/studio/study-art";
import { PillButton } from "@/components/studio/motion-primitives";
import { CompareSlider } from "@/components/studio/compare-slider";
import { ScreensViewer } from "@/components/studio/screens-viewer";
import { CaseLab } from "@/components/studio/case-labs";
import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");
const LEDS = ["var(--rc-foil)", "var(--rc-foil)", "var(--rc-foil)", "var(--rc-foil)", "var(--rc-blue)", "var(--rc-blue)", "var(--rc-blue-300)", "var(--rc-blue-300)"];

/** "172,337" | "0.46s" | "100%" | "4.6 MB" -> count-up parts; anything else stays static. */
function parseMetric(value: string) {
  const m = value.match(/^(\d[\d,]*(?:\.\d+)?)(\D*)$/);
  if (!m) return null;
  const raw = m[1];
  return {
    target: Number(raw.replace(/,/g, "")),
    decimals: raw.includes(".") ? raw.split(".")[1].length : 0,
    grouped: raw.includes(","),
    suffix: m[2],
  };
}

const GLANCE = [
  { key: "challenge", label: "The challenge" },
  { key: "approach", label: "What I did" },
  { key: "outcome", label: "The outcome" },
] as const;

export function CaseStudyView({ study, next, prev }: { study: CaseStudy; next: CaseStudy; prev: CaseStudy }) {
  const root = useRef<HTMLDivElement>(null);
  const live = study.links.find((l) => /^live/i.test(l.label));
  const plate = study.plate;
  // Host shown in the screens viewer's address bar.
  const site = (() => {
    const href = study.links.find((l) => /^live/i.test(l.label))?.href ?? study.links[0]?.href;
    try {
      return href ? new URL(href).hostname.replace(/^www\./, "") : study.shortTitle;
    } catch {
      return study.shortTitle;
    }
  })();
  const [chapter, setChapter] = useState(0);

  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      const leds = gsap.utils.toArray<HTMLElement>(".cs-led", root.current);
      const bar = root.current?.querySelector<HTMLElement>(".cs-progress");

      // Reading progress: the 8-LED shift light fills as you read the chapters.
      ScrollTrigger.create({
        trigger: ".cs-body",
        start: "top 60%",
        end: "bottom 60%",
        onUpdate: (self) => {
          const lit = Math.round(self.progress * leds.length);
          leds.forEach((led, i) => (led.style.opacity = i < lit ? "1" : "0.16"));
          if (bar) bar.style.transform = `scaleX(${self.progress.toFixed(3)})`;
        },
      });
      gsap.utils.toArray<HTMLElement>(".cs-chapter").forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && setChapter(i),
        });
      });

      if (reduce) return;

      // Title: lines rise out of masks.
      const title = SplitText.create(".cs-title", { type: "lines", mask: "lines" });
      gsap.from(title.lines, { yPercent: 110, duration: 1.2, stagger: 0.08, delay: 0.15 });
      gsap.from(".cs-meta > div", { opacity: 0, y: 16, duration: 0.8, stagger: 0.06, delay: 0.45 });

      // Chapter headings + copy.
      const heads = SplitText.create(".cs-chapter-head", { type: "lines", mask: "lines" });
      heads.lines.forEach((line) =>
        gsap.from(line, { yPercent: 110, duration: 1, scrollTrigger: { trigger: line, start: "top 88%" } })
      );
      // Gallery: each shot opens from a slit, like the split plate.
      gsap.utils.toArray<HTMLElement>(".cs-shot").forEach((el) =>
        gsap.fromTo(
          el,
          { clipPath: "inset(12% 12% 12% 12% round 1.25rem)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 1.25rem)",
            duration: 1.3,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 85%" },
          }
        )
      );
      gsap.utils.toArray<HTMLElement>(".cs-fade").forEach((el) =>
        gsap.from(el, { opacity: 0, y: 24, duration: 1, scrollTrigger: { trigger: el, start: "top 86%" } })
      );

      // Split reveal: two curtains part to show the detail plate. The curtains
      // are parked open in markup (no-JS / reduced motion) and closed here.
      gsap
        .timeline({ scrollTrigger: { trigger: ".cs-split", start: "top 75%" } })
        .fromTo(".cs-curtain-l", { xPercent: 0 }, { xPercent: -101, duration: 1.4, ease: "power4.inOut" }, 0)
        .fromTo(".cs-curtain-r", { xPercent: 0 }, { xPercent: 101, duration: 1.4, ease: "power4.inOut" }, 0)
        .from(".cs-split-art", { scale: 1.25, duration: 1.8, ease: "expo.out" }, 0.1);

      // Metrics count up once.
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const target = Number(el.dataset.count);
        const decimals = Number(el.dataset.decimals);
        const grouped = el.dataset.grouped === "1";
        const obj = { v: 0 };
        gsap.to(obj, {
          v: target,
          duration: 1.6,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%" },
          onUpdate: () => {
            el.textContent = grouped
              ? Math.round(obj.v).toLocaleString("en-US")
              : obj.v.toFixed(decimals);
          },
        });
      });

      return () => {
        title.revert();
        heads.revert();
      };
    },
    { scope: root }
  );

  const meta = [
    { label: "Client", value: study.client },
    { label: "Role", value: study.role },
    { label: "Timeline", value: study.timeline },
    { label: "Discipline", value: study.tags.join(" / ") },
  ];

  return (
    <div ref={root}>
      {/* Reading progress for small screens (the LED rail is desktop only) */}
      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-0.5 lg:hidden">
        <div className="cs-progress h-full origin-left scale-x-0 bg-rc-foil" />
      </div>

      {/* 1. Title + meta */}
      <header className="mx-auto max-w-6xl px-4 pt-32 sm:px-6 sm:pt-40 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/work"
          className="group inline-flex items-center gap-2 text-sm text-rc-blue-300 transition-colors hover:text-rc-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue"
        >
          <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" weight="bold" />
          All work
        </Link>
        <p className="text-sm text-rc-blue-300">{study.category}</p>
        </div>
        <h1 className="cs-title mt-8 max-w-5xl font-heading text-[clamp(2.5rem,6vw,5.25rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-rc-paper [overflow-wrap:break-word]">
          {study.title}
        </h1>

        <dl className="cs-meta mt-12 grid grid-cols-1 gap-6 border-t border-rc-almond/14 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          {meta.map((m) => (
            <div key={m.label}>
              <dt className="text-sm text-rc-blue-300">{m.label}</dt>
              <dd className="mt-1.5 text-base leading-snug text-rc-paper">{m.value}</dd>
            </div>
          ))}
        </dl>
        {live && (
          <div className="cs-meta mt-8">
            <div>
              <PillButton href={live.href} variant="almond" external>
                Visit the {live.label.toLowerCase()}
              </PillButton>
            </div>
          </div>
        )}
      </header>

      {/* 2. Cover (morphs from the work tile) */}
      <div className="mx-auto mt-12 max-w-6xl px-4 sm:px-6 lg:px-8">
        <MorphTarget slug={study.slug}>
          <div
            className={cn(
              "@container relative w-full overflow-clip rounded-[1.5rem] ring-1 ring-rc-almond/10",
              study.cover ? "aspect-[16/10] lg:aspect-[16/9]" : "aspect-[3/2] lg:aspect-[2.25/1]"
            )}
            style={{ backgroundColor: STUDY_GROUND[study.slug] }}
          >
            <div className={cn("@container absolute inset-y-0 left-1/2 w-full -translate-x-1/2", !study.cover && "lg:w-[66.6%]")}>
              <StudyArt study={study} priority />
            </div>
          </div>
        </MorphTarget>
      </div>

      {/* 3. Overview */}
      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-24 sm:px-6 lg:grid-cols-12 lg:px-8">
        <p className="cs-fade font-heading text-2xl font-medium leading-[1.35] tracking-[-0.02em] text-rc-paper sm:text-3xl lg:col-span-8">
          {study.summary}
        </p>
        <div className="cs-fade space-y-6 lg:col-span-4">
          <div>
            <p className="text-sm text-rc-blue-300">Built with</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {study.stack.map((tech) => (
                <li key={tech} className="rounded-full border border-rc-almond/16 px-3 py-1 text-sm text-rc-almond">
                  {tech}
                </li>
              ))}
            </ul>
          </div>
          <ul className="space-y-2">
            {study.links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 text-base text-rc-paper underline decoration-rc-blue/50 underline-offset-4 transition-colors hover:decoration-rc-almond focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue"
                >
                  {link.label}
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" weight="bold" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3b. At a glance */}
      <section aria-label="At a glance" className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 lg:px-8">
        <dl className="grid grid-cols-1 gap-px overflow-clip rounded-[1.25rem] bg-rc-almond/12 ring-1 ring-rc-almond/12 md:grid-cols-3">
          {GLANCE.map((g, i) => (
            <div key={g.key} className="cs-fade flex flex-col bg-rc-night p-6 sm:p-8">
              <dt className="flex items-center gap-3 text-sm text-rc-foil">
                <span className="tabular-nums text-rc-blue-300">{pad(i + 1)}</span>
                {g.label}
              </dt>
              <dd className="mt-4 text-base leading-relaxed text-rc-paper sm:text-lg">{study.glance[g.key]}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 4. Chapters with sticky rail */}
      <section className="cs-body mx-auto grid max-w-6xl grid-cols-1 gap-10 border-t border-rc-almond/14 px-4 pt-16 sm:px-6 lg:grid-cols-12 lg:px-8">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-28">
            <div aria-hidden="true" className="flex gap-1.5">
              {LEDS.map((c, i) => (
                <span key={i} className="cs-led h-3 w-2.5 rounded-[3px] transition-opacity duration-300" style={{ backgroundColor: c, opacity: 0.16 }} />
              ))}
            </div>
            <nav aria-label="Chapters" className="mt-6">
              <ol className="space-y-3">
                {study.sections.map((s, i) => (
                  <li key={s.heading}>
                    <a
                      href={`#chapter-${i + 1}`}
                      className={cn(
                        "flex gap-3 text-sm leading-snug transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue",
                        chapter === i ? "text-rc-paper" : "text-rc-blue-300/70 hover:text-rc-blue-300"
                      )}
                    >
                      <span className="tabular-nums text-rc-foil">{pad(i + 1)}</span>
                      {s.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </aside>

        <div className="space-y-24 lg:col-span-9">
          {study.sections.map((section, i) => (
            <div key={section.heading}>
              <article id={`chapter-${i + 1}`} className="cs-chapter scroll-mt-28">
                <p className="text-sm tabular-nums text-rc-foil">Chapter {pad(i + 1)}</p>
                <h2 className="cs-chapter-head mt-3 max-w-3xl font-heading text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-rc-paper sm:text-4xl">
                  {section.heading}
                </h2>
                <p className="cs-fade mt-6 max-w-2xl text-lg leading-[1.7] text-rc-blue-300">{section.body}</p>
              </article>

              {/* Split reveal after the first chapter: the detail plate */}
              {i === 0 && (
                <figure className="cs-split mt-20">
                  <div
                    className="relative aspect-[16/9] overflow-clip rounded-[1.25rem] ring-1 ring-rc-almond/10"
                    style={{ backgroundColor: STUDY_GROUND[study.slug] }}
                  >
                    {plate ? (
                      <div className="cs-split-art absolute inset-0">
                        <Image
                          src={plate.src}
                          alt={plate.alt}
                          fill
                          sizes="(min-width: 1024px) 860px, 100vw"
                          className="object-cover object-top"
                        />
                      </div>
                    ) : (
                      <div className="cs-split-art @container absolute inset-y-0 left-1/2 w-[133%] -translate-x-[38%]">
                        <StudyArt study={study} />
                      </div>
                    )}
                    <div aria-hidden="true" className="cs-curtain-l absolute inset-y-0 left-0 w-1/2 -translate-x-[101%] bg-rc-deep" />
                    <div aria-hidden="true" className="cs-curtain-r absolute inset-y-0 right-0 w-1/2 translate-x-[101%] bg-rc-deep" />
                  </div>
                  {(plate?.caption ?? study.visualHighlights[0]) && (
                    <figcaption className="mt-3 max-w-xl text-sm text-rc-blue-300">{plate?.caption ?? study.visualHighlights[0]}</figcaption>
                  )}
                </figure>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 4b. Before / after */}
      {study.compares && (
        <section aria-labelledby="cs-compare-title" className="mx-auto max-w-6xl px-4 pt-28 sm:px-6 lg:px-8">
          <h2 id="cs-compare-title" className="font-heading text-3xl font-semibold tracking-[-0.03em] text-rc-paper sm:text-4xl">
            {study.compares.title}
          </h2>
          <p className="mb-8 mt-3 max-w-2xl text-base leading-relaxed text-rc-blue-300">{study.compares.intro}</p>
          <CompareSlider items={study.compares.items} />
        </section>
      )}

      {/* 4c. The live product, page by page */}
      {study.screens && study.screens.length > 0 && <ScreensViewer screens={study.screens} site={site} />}

      {/* 4d. Hands-on piece */}
      {study.lab && <CaseLab lab={study.lab} />}

      {/* 5. Results */}
      <section className="mx-auto max-w-6xl px-4 pt-28 sm:px-6 lg:px-8">
        <h2 className="font-heading text-3xl font-semibold tracking-[-0.03em] text-rc-paper sm:text-4xl">By the numbers</h2>
        <dl className="mt-10 grid grid-cols-1 border-t border-rc-almond/14 sm:grid-cols-2 lg:grid-cols-4">
          {study.metrics.map((metric) => {
            const p = parseMetric(metric.value);
            return (
              <div key={metric.label} className="cs-fade flex flex-col border-b border-rc-almond/14 py-8 pr-6">
                <dt className="order-2 mt-2 text-base text-rc-almond">{metric.label}</dt>
                <dd className="order-1 font-heading text-4xl font-semibold tabular-nums tracking-[-0.03em] text-rc-paper sm:text-5xl">
                  {p ? (
                    <>
                      <span data-count={p.target} data-decimals={p.decimals} data-grouped={p.grouped ? "1" : "0"}>
                        {metric.value.replace(p.suffix, "")}
                      </span>
                      {p.suffix}
                    </>
                  ) : (
                    metric.value
                  )}
                </dd>
                {metric.detail && <dd className="order-3 mt-1 text-sm leading-relaxed text-rc-blue-300">{metric.detail}</dd>}
              </div>
            );
          })}
        </dl>
      </section>

      {/* 6. Details + candour */}
      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 pt-24 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="cs-fade lg:col-span-6">
          <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-rc-paper">Details worth noticing</h2>
          <ul className="mt-6 space-y-4">
            {study.visualHighlights.map((h) => (
              <li key={h} className="flex gap-3 text-base leading-relaxed text-rc-blue-300">
                <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rc-foil" />
                {h}
              </li>
            ))}
          </ul>
        </div>
        <div className="cs-fade lg:col-span-6">
          <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-rc-paper">Honest caveats</h2>
          <p className="mt-6 text-base leading-[1.75] text-rc-blue-300">{study.impactCaveat}</p>
        </div>
      </section>

      {/* 7. Walkthrough */}
      <section className="mx-auto max-w-6xl px-4 pt-24 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-5 border-y border-rc-almond/12 py-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-xl font-semibold text-rc-paper">Want the full story?</h2>
            <p className="mt-1 max-w-md text-sm leading-relaxed text-rc-blue-300">
              Trade-offs, dead ends and the decisions behind the build, in a short walkthrough.
            </p>
          </div>
          <PillButton
            href={`mailto:${STUDIO_INFO.email}?subject=${encodeURIComponent(`Walkthrough request: ${study.shortTitle}`)}`}
            variant="almond"
            external
          >
            Email RCintel
          </PillButton>
        </div>
      </section>

      {/* 8. Previous + next project */}
      <nav aria-label="More projects" className="mx-auto mt-24 max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href={`/work/${prev.slug}`}
          className="group inline-flex items-center gap-2 text-sm text-rc-blue-300 transition-colors hover:text-rc-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue"
        >
          <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" weight="bold" />
          Previous: {prev.shortTitle}
        </Link>
      </nav>
      <Link
        href={`/work/${next.slug}`}
        onClick={(e) => rememberMorph(next.slug, e.currentTarget.querySelector("[data-morph-src]"))}
        className="group mx-auto mb-24 mt-8 block max-w-6xl px-4 focus-visible:outline-none sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 items-end gap-8 border-t border-rc-almond/14 pt-10 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="text-sm text-rc-foil">Next project</p>
            <p className="mt-4 font-heading text-4xl font-semibold leading-[1] tracking-[-0.04em] text-rc-paper transition-colors duration-300 group-hover:text-rc-almond group-focus-visible:underline sm:text-6xl">
              {next.shortTitle}
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-sm text-rc-blue-300">
              {next.tags.join(" / ")}
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" weight="bold" />
            </p>
          </div>
          <div className="md:col-span-5">
              <div
                data-morph-src
                className="@container relative aspect-[3/2] w-full overflow-clip rounded-[1.25rem] ring-1 ring-rc-almond/10"
                style={{ backgroundColor: STUDY_GROUND[next.slug] }}
              >
                <div className="rc-tile-art absolute inset-0">
                  <StudyArt study={next} />
                </div>
              </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
