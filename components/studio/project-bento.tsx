"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, LockSimple } from "@phosphor-icons/react";
import { CASE_STUDIES, STUDIO_INFO, type CaseStudy } from "@/lib/studio-data";
import { RevealBlock, ShiftLights } from "@/components/studio/motion-primitives";
import { cn } from "@/lib/utils";

const SURFACE_STYLES: Record<
  CaseStudy["theme"]["surface"],
  {
    shell: string;
    core: string;
    title: string;
    muted: string;
    arrowBg: string;
    arrowText: string;
  }
> = {
  deep: {
    shell: "bg-[#F3EEE5]/6 ring-1 ring-[#E1D4C0]/14",
    core: "bg-[#2B3A4C] shadow-[inset_0_1px_1px_rgba(243,238,229,0.14)]",
    title: "text-[#F3EEE5]",
    muted: "text-[#9DB4CB]",
    arrowBg: "bg-[#E1D4C0] group-hover:bg-[#F3EEE5]",
    arrowText: "text-[#1F2A36]",
  },
  almond: {
    shell: "bg-[#E1D4C0]/16 ring-1 ring-[#E1D4C0]/24",
    core: "bg-[#E1D4C0] shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)]",
    title: "text-[#1F2A36]",
    muted: "text-[#2B3A4C]/80",
    arrowBg: "bg-[#1F2A36] group-hover:bg-[#2B3A4C]",
    arrowText: "text-[#F3EEE5]",
  },
  paper: {
    shell: "bg-[#F3EEE5]/14 ring-1 ring-[#F3EEE5]/22",
    core: "bg-[#F3EEE5] shadow-[inset_0_1px_1px_rgba(255,255,255,0.6)]",
    title: "text-[#1F2A36]",
    muted: "text-[#2B3A4C]/78",
    arrowBg: "bg-[#1F2A36] group-hover:bg-[#2B3A4C]",
    arrowText: "text-[#F3EEE5]",
  },
  night: {
    shell: "bg-[#E1D4C0]/8 ring-1 ring-[#E1D4C0]/14",
    core: "bg-[#1A242F] shadow-[inset_0_1px_1px_rgba(243,238,229,0.1)]",
    title: "text-[#F3EEE5]",
    muted: "text-[#9DB4CB]",
    arrowBg: "bg-[#E1D4C0] group-hover:bg-[#F3EEE5]",
    arrowText: "text-[#1F2A36]",
  },
};

function StudyPreview({ study }: { study: CaseStudy }) {
  if (study.slug === "ri360") {
    return (
      <div className="relative h-full min-h-[210px] w-full overflow-hidden rounded-2xl border border-[#E1D4C0]/14 bg-[#1F2A36] p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9DB4CB]">
            Paper &amp; Pit Wall
          </span>
          <ShiftLights />
        </div>
        <div className="my-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-[#E1D4C0]/12 bg-[#2B3A4C]/65 p-3.5">
            <div className="font-heading text-xl font-semibold text-[#F3EEE5]">
              172,337
            </div>
            <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#9DB4CB]">
              Clean F1 Laps
            </div>
          </div>
          <div className="rounded-xl border border-[#E1D4C0]/12 bg-[#F3EEE5] p-3.5 text-[#1F2A36]">
            <div className="font-heading text-xl font-semibold">0.46s</div>
            <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#5F7F9F]">
              Median Error
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-[#E1D4C0]/10 pt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#E1D4C0]">
          <span>157 Races · 2019–2026</span>
          <span>4.6 MB Static</span>
        </div>
      </div>
    );
  }

  if (study.slug === "rcintel-brand-system") {
    return (
      <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-[#2B3A4C]/12 bg-[#1F2A36] px-5 py-4">
        <Image
          src="/brand/rcintel-signature-foil-for-dark.svg"
          alt="RCintel Signature Lockup"
          width={124}
          height={54}
          className="h-11 w-auto"
        />
        <Image
          src="/brand/rcintel-badge.svg"
          alt="RCintel Badge"
          width={40}
          height={40}
          className="h-10 w-10"
        />
      </div>
    );
  }

  if (study.slug === "safal-vidyalaya") {
    return (
      <div className="mt-6 rounded-2xl border border-[#2B3A4C]/12 bg-white/80 px-5 py-4">
        <div className="flex items-center justify-between border-b border-[#2B3A4C]/10 pb-2.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5F7F9F]">
            EN · ગુજરાતી · हिन्दी
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#2B3A4C]">
            Std 1–12
          </span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {["1–5", "6–8", "9–10", "11–12"].map((stage) => (
            <div
              key={stage}
              className="whitespace-nowrap rounded-lg bg-[#F3EEE5] py-2 text-center font-mono text-[11px] font-medium text-[#1F2A36]"
            >
              Std {stage}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (study.slug === "portfolio-v2") {
    return (
      <div className="mt-6 rc-grid-dark rounded-2xl border border-[#E1D4C0]/14 bg-[#141416] px-5 py-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9DB4CB]">
            Cutting Mat
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9B89A]">
            15.1 : 1
          </span>
        </div>
        <p className="mt-2.5 font-heading text-sm text-[#EDE8DF]">
          Fraunces · Geist · Geist Mono
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 rounded-2xl border border-[#2B3A4C]/12 bg-white/80 px-5 py-4 flex items-center justify-between">
      <div>
        <div className="font-heading text-sm font-semibold text-[#1F2A36]">
          Kindly Respond
        </div>
        <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5F7F9F]">
          Apps Script · Sheets
        </div>
      </div>
      <span className="rounded-full bg-[#E1D4C0] px-3 py-1 font-mono text-[10px] font-medium text-[#1F2A36]">
        142+ RSVPs
      </span>
    </div>
  );
}

export function ProjectBento() {
  const [featured, ...rest] = CASE_STUDIES;
  const featuredTone = SURFACE_STYLES[featured.theme.surface];

  return (
    <section
      id="work"
      className="relative bg-[#1F2A36] py-24 sm:py-32 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <RevealBlock className="mb-12">
          <h2 className="font-heading text-3xl font-semibold tracking-[-0.03em] text-[#F3EEE5] sm:text-5xl">
            Selected Work.
          </h2>
        </RevealBlock>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Lead Featured Horizontal Split Card */}
          <RevealBlock className="lg:col-span-12">
            <Link
              href={`/work/${featured.slug}`}
              className={cn(
                "group rc-card-lift block rounded-[2rem] p-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7393B3]",
                featuredTone.shell
              )}
            >
              <article
                className={cn(
                  "grid grid-cols-1 gap-8 rounded-[calc(2rem-0.375rem)] p-6 sm:p-9 lg:grid-cols-12 lg:items-center",
                  featuredTone.core
                )}
              >
                <div className="lg:col-span-6 flex flex-col items-start justify-between gap-6">
                  <div>
                    <h3
                      className={cn(
                        "font-heading text-2xl font-semibold tracking-[-0.02em] sm:text-4xl",
                        featuredTone.title
                      )}
                    >
                      {featured.shortTitle}
                    </h3>
                    <p
                      className={cn(
                        "mt-3 max-w-lg text-sm leading-relaxed sm:text-base",
                        featuredTone.muted
                      )}
                    >
                      {featured.summary}
                    </p>
                  </div>

                  <span
                    aria-label="Read RI360 case study"
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-1",
                      featuredTone.arrowBg,
                      featuredTone.arrowText
                    )}
                  >
                    <ArrowRight className="h-4 w-4" weight="bold" />
                  </span>
                </div>

                <div className="lg:col-span-6">
                  <StudyPreview study={featured} />
                </div>
              </article>
            </Link>
          </RevealBlock>

          {/* 2-Column Case Studies */}
          {rest.map((study, index) => {
            const tone = SURFACE_STYLES[study.theme.surface];
            return (
              <RevealBlock
                key={study.slug}
                delay={(index + 1) * 0.05}
                className="lg:col-span-6"
              >
                <Link
                  href={`/work/${study.slug}`}
                  className={cn(
                    "group rc-card-lift block h-full rounded-[2rem] p-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7393B3]",
                    tone.shell
                  )}
                >
                  <article
                    className={cn(
                      "flex h-full flex-col justify-between rounded-[calc(2rem-0.375rem)] p-6 sm:p-8",
                      tone.core
                    )}
                  >
                    <div>
                      <h3
                        className={cn(
                          "font-heading text-2xl font-semibold tracking-[-0.02em]",
                          tone.title
                        )}
                      >
                        {study.shortTitle}
                      </h3>
                      <p
                        className={cn(
                          "mt-2.5 text-sm leading-relaxed",
                          tone.muted
                        )}
                      >
                        {study.summary}
                      </p>

                      <StudyPreview study={study} />
                    </div>

                    <div className="mt-7 flex items-center">
                      <span
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-1",
                          tone.arrowBg,
                          tone.arrowText
                        )}
                      >
                        <ArrowRight className="h-4 w-4" weight="bold" />
                      </span>
                    </div>
                  </article>
                </Link>
              </RevealBlock>
            );
          })}

          {/* Active Client Commissions (Gated Walkthrough Card) */}
          <RevealBlock delay={0.25} className="lg:col-span-12">
            <a
              href={`mailto:${STUDIO_INFO.email}?subject=${encodeURIComponent(
                "Request walkthrough of active RCintel commissions"
              )}`}
              className="group rc-card-lift block rounded-[2rem] bg-[#E1D4C0]/8 p-1.5 ring-1 ring-[#E1D4C0]/14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7393B3]"
            >
              <div className="flex flex-col gap-5 rounded-[calc(2rem-0.375rem)] bg-[#1A242F] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                <div className="flex items-start gap-4 sm:items-center">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E1D4C0]/20 bg-[#2B3A4C]/60 text-[#C9B89A]">
                    <LockSimple className="h-4 w-4" weight="bold" />
                  </span>
                  <div>
                    <h3 className="font-heading text-xl font-semibold text-[#F3EEE5]">
                      Additional client commissions are currently underway
                    </h3>
                    <p className="mt-1 text-sm text-[#9DB4CB]">
                      Private walkthroughs available on request.
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#E1D4C0] shrink-0 group-hover:underline">
                  Request walkthrough -&gt;
                </span>
              </div>
            </a>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
