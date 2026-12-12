import Image from "next/image";
import type { CaseStudy } from "@/lib/studio-data";
import { cn } from "@/lib/utils";

/**
 * Artwork for each case study: the real screenshot (study.cover) where one
 * exists, else a typographic "poster" composed from the project's own facts
 * and palette. Sizes use container-query units
 * (cqw), so the same art renders as a grid thumbnail, a list-hover preview
 * and the case-study hero. The parent must set `@container` and a size.
 */

const LEDS = ["var(--rc-foil)", "var(--rc-foil)", "var(--rc-foil)", "var(--rc-foil)", "var(--rc-blue)", "var(--rc-blue)", "var(--rc-deep)", "var(--rc-deep)"];

function Leds({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("flex items-center gap-[0.8cqw]", className)}>
      {LEDS.map((color, i) => (
        <span key={i} className="h-[1.6cqw] w-[1.1cqw] rounded-[0.3cqw]" style={{ backgroundColor: color }} />
      ))}
    </div>
  );
}

/** Background surface for each study, used by frames that wrap the art. */
export const STUDY_GROUND: Record<string, string> = {
  ri360: "var(--rc-deep)",
  "rcintel-brand-system": "var(--rc-almond)",
  "safal-vidyalaya": "var(--rc-paper)",
  "portfolio-v2": "var(--rc-mat)",
  "wedding-rsvp": "var(--rc-linen)",
  tessra: "#F3E8D5",
};

function Ri360Art() {
  // A hand-drawn lap-time trace: slower out-lap, tyre-wear drift, pit stop spike, fresh-tyre drop.
  const trace =
    "M0 62 L6 40 L12 38 L18 39 L24 40 L30 41 L36 43 L42 44 L48 46 L52 20 L56 34 L62 33 L68 34 L74 35 L80 37 L86 38 L92 40 L100 41";
  return (
    <div className="rc-grid-dark absolute inset-0 flex flex-col justify-between p-[5cqw] text-rc-paper">
      <div className="flex items-center justify-between font-mono text-[1.5cqw] text-rc-blue-300">
        <span>Lap time, stint model</span>
        <Leds />
      </div>
      <svg viewBox="0 0 100 70" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-[5cqw] top-[22%] h-[38%] w-[90cqw] overflow-visible">
        <path d={trace} fill="none" stroke="var(--rc-blue)" strokeWidth="0.6" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 2 }} />
        <path d={trace} fill="none" stroke="var(--rc-foil)" strokeDasharray="1.5 2.5" strokeWidth="0.4" transform="translate(0 6)" style={{ strokeWidth: 1.25 }} vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="flex items-end justify-between">
        <div>
          <div className="font-heading text-[9cqw] font-semibold leading-none tracking-[-0.04em]">172,337</div>
          <div className="mt-[1cqw] font-mono text-[1.5cqw] text-rc-blue-300">Clean laps, 157 races</div>
        </div>
        <div className="rounded-[1.4cqw] bg-rc-paper px-[2.4cqw] py-[1.6cqw] text-right text-rc-night">
          <div className="font-heading text-[4.2cqw] font-semibold leading-none">0.46s</div>
          <div className="mt-[0.6cqw] font-mono text-[1.3cqw] text-rc-blue-700">Median error</div>
        </div>
      </div>
    </div>
  );
}

function BrandArt() {
  const swatches = ["var(--rc-night)", "var(--rc-paper)", "var(--rc-blue)", "var(--rc-almond)", "var(--rc-deep)", "var(--rc-foil)"];
  return (
    <div className="absolute inset-0 grid grid-cols-[1.25fr_1fr]">
      <div className="relative flex items-center justify-center bg-rc-almond">
        <Image
          src="/brand/rcintel-signature-slate-for-light.svg"
          alt=""
          width={320}
          height={140}
          className="h-auto w-[34cqw]"
        />
        <span className="absolute left-[4cqw] top-[4cqw] font-mono text-[1.5cqw] text-rc-deep/70">
          Brand kit v2.0
        </span>
      </div>
      <div className="relative flex flex-col items-center justify-center gap-[3cqw] bg-rc-deep">
        <Image src="/brand/rcintel-badge.svg" alt="" width={120} height={120} className="h-[14cqw] w-[14cqw]" />
        <Leds />
        <div className="absolute inset-x-0 bottom-0 flex h-[5cqw]">
          {swatches.map((c) => (
            <span key={c} className="flex-1" style={{ backgroundColor: c }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function SafalArt() {
  const stages = [
    { label: "Std 1–5", color: "var(--rc-stage-1)" },
    { label: "Std 6–8", color: "var(--rc-stage-2)" },
    { label: "Std 9–10", color: "var(--rc-stage-3)" },
    { label: "Std 11–12", color: "var(--rc-stage-4)" },
  ];
  return (
    <div
      className="absolute inset-0 bg-rc-paper text-rc-night"
      style={{
        backgroundImage: "repeating-linear-gradient(to bottom, transparent 0, transparent calc(4.4cqw - 1px), rgba(95,127,159,0.22) calc(4.4cqw - 1px), rgba(95,127,159,0.22) 4.4cqw)",
      }}
    >
      <span aria-hidden="true" className="absolute inset-y-0 left-[9cqw] w-px bg-rc-margin/55" />
      <div className="absolute inset-0 flex flex-col justify-between py-[5cqw] pl-[13cqw] pr-[5cqw]">
        <div className="flex items-center justify-between font-mono text-[1.5cqw] text-rc-blue-700">
          <span>EN / ગુજરાતી / हिन्दी</span>
          <span>Sector 22</span>
        </div>
        <div>
          <div className="font-heading text-[6.4cqw] font-semibold leading-[0.98] tracking-[-0.035em]">
            Std 1 to 12.
            <br />
            <span className="text-rc-blue-700">Book a visit.</span>
          </div>
          <div className="mt-[3cqw] grid grid-cols-4 gap-[1.4cqw]">
            {stages.map((s) => (
              <div key={s.label} className="rounded-[1cqw] px-[1.4cqw] py-[1.6cqw] font-mono text-[1.45cqw] font-medium" style={{ backgroundColor: s.color }}>
                {s.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function PortfolioArt() {
  return (
    <div
      className="absolute inset-0 bg-rc-mat text-rc-chalk"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(237,232,223,0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(237,232,223,0.09) 1px, transparent 1px), linear-gradient(to right, rgba(237,232,223,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(237,232,223,0.035) 1px, transparent 1px)",
        backgroundSize: "12cqw 12cqw, 12cqw 12cqw, 3cqw 3cqw, 3cqw 3cqw",
      }}
    >
      <div className="absolute inset-0 flex flex-col justify-between p-[5cqw]">
        <div className="flex items-center justify-between font-mono text-[1.5cqw] text-rc-blue-300">
          <span>Cutting mat, #141416</span>
          <span className="text-rc-foil">15.1 : 1</span>
        </div>
        <div className="font-heading text-[8cqw] font-light leading-[0.95] tracking-[-0.02em]">
          A design desk,
          <br />
          <span className="not-italic font-heading font-semibold tracking-[-0.045em]">not a dashboard.</span>
        </div>
        <div className="flex gap-[1.4cqw] font-mono text-[1.4cqw]">
          {["Snappy", "Gentle", "Bouncy", "Heavy", "Instant"].map((s) => (
            <span key={s} className="rounded-full border border-rc-chalk/20 px-[1.6cqw] py-[0.8cqw] text-rc-chalk/80">
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function WeddingArt() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-rc-linen text-rc-night">
      <div className="flex h-[78%] w-[52%] flex-col items-center justify-between border border-rc-night/25 bg-rc-card px-[4cqw] py-[4.5cqw] text-center shadow-rc-paper">
        <span className="font-mono text-[1.3cqw] text-rc-blue-700">The pleasure of your company</span>
        <div className="font-heading text-[6cqw] font-light leading-none">Kindly Respond</div>
        <div className="flex w-full flex-col gap-[1.2cqw]">
          <span className="rounded-full bg-rc-night py-[1.2cqw] font-mono text-[1.4cqw] text-rc-paper">With pleasure</span>
          <span className="rounded-full border border-rc-night/30 py-[1.2cqw] font-mono text-[1.4cqw]">In spirit</span>
        </div>
      </div>
      <span className="absolute bottom-[4cqw] right-[4cqw] font-mono text-[1.5cqw] text-rc-deep/70">
        142+ RSVPs, synced to Sheets
      </span>
    </div>
  );
}

const ART: Record<string, () => React.ReactElement> = {
  ri360: Ri360Art,
  "rcintel-brand-system": BrandArt,
  "safal-vidyalaya": SafalArt,
  "portfolio-v2": PortfolioArt,
  "wedding-rsvp": WeddingArt,
};

/**
 * Fills its (positioned, sized, `@container`) parent with the study's artwork:
 * the real screenshot when the study has a `cover`, otherwise the drawn poster.
 */
export function StudyArt({ study, priority = false, sizes = "(min-width: 1024px) 66vw, 100vw" }: { study: CaseStudy; priority?: boolean; sizes?: string }) {
  if (study.cover) {
    return (
      <Image
        src={study.cover.src}
        alt={study.cover.alt}
        fill
        priority={priority}
        sizes={sizes}
        className="object-cover object-top"
      />
    );
  }
  const Art = ART[study.slug];
  if (!Art) {
    return <div className="absolute inset-0" style={{ backgroundColor: STUDY_GROUND[study.slug] ?? "var(--rc-deep)" }} />;
  }
  return <Art />;
}
