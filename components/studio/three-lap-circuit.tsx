"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Check } from "@phosphor-icons/react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * About: the story as a three-lap race.
 *
 * The section pins while you scroll. Five start lights come on and go out,
 * then the capsule mascot (seen from above) drives one lap per chapter
 * around a top-down circuit: Data, Design, Decision. Each lap lays its own
 * coloured racing line, so all three stay on the track at the end, and the
 * timing board beside it marks the chapter on track and the ones done.
 *
 * Everything is in the brand palette: blue, foil and paper racing lines,
 * paper and foil kerbs, almond start lights. Each chapter is set big in the
 * poster face with its lap number behind the circuit, a pit board line
 * gives the real milestone, and a bar under the board shows the race.
 *
 * Without motion (reduced motion or no JS) the circuit shows all three
 * racing lines and the board lists every chapter.
 */

const LAPS = [
  { word: "Data", text: "Computer Science, because I loved data, AI and machine learning.", pit: "Bachelor's in Computer Science", color: "var(--rc-blue-300)", width: 9 },
  { word: "Design", text: "Somewhere along the way, I fell harder for design.", pit: "First freelance commission, 2024", color: "var(--rc-foil)", width: 6 },
  { word: "Decision", text: "After my degree, I chose to do what I really like.", pit: "RCintel opens, January 2027", color: "var(--rc-paper)", width: 3.5 },
] as const;

// A closed circuit drawn in an 800 x 520 space (shown cropped to the track), starting on the start/finish straight.
const TRACK =
  "M 330 440 L 560 440 C 660 440 705 390 695 325 C 685 262 625 250 585 272 C 545 294 500 276 500 232 C 500 182 560 160 612 140 C 686 112 690 54 628 50 L 300 50 C 218 50 186 92 214 142 C 242 192 300 204 280 252 C 262 300 182 292 140 324 C 88 364 92 440 154 440 Z";

export function ThreeLapCircuit() {
  const root = useRef<HTMLDivElement>(null);
  const [lap, setLap] = useState(-1); // -1: on the grid; 0..2 racing; 3: finished

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = root.current!;
        el.classList.add("is-live");
        const lines = gsap.utils.toArray<SVGPathElement>(".tl-line", el);
        const len = lines[0].getTotalLength();
        gsap.set(lines, { strokeDasharray: len, strokeDashoffset: len });
        gsap.set(".tl-light", { fill: "var(--rc-deep)" });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "+=170%",
            pin: true,
            scrub: 0.7,
            onUpdate: (self) => {
              const t = self.progress * tl.duration();
              setLap(t < 0.55 ? -1 : t >= 3.55 ? 3 : Math.floor(t - 0.55));
            },
          },
        });

        // Lights: on one by one, then out together.
        tl.to(".tl-light", { fill: "var(--rc-almond)", duration: 0.06, stagger: 0.08 }, 0)
          .to(".tl-light", { fill: "var(--rc-deep)", duration: 0.04 }, 0.5)
          .fromTo(".tl-go", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.08 }, 0.5)
          .to(".tl-go", { opacity: 0, duration: 0.1 }, 0.75);

        // Three laps: the car goes round, each lap laying its own line.
        LAPS.forEach((_, i) => {
          const at = 0.55 + i;
          tl.to(
            ".tl-car",
            { motionPath: { path: ".tl-track", align: ".tl-track", alignOrigin: [0.5, 0.5], autoRotate: true, start: 0, end: 1 }, duration: 1, ease: "power1.inOut", immediateRender: false },
            at
          ).to(lines[i], { strokeDashoffset: 0, duration: 1, ease: "power1.inOut" }, at);
        });

        // Chequered flag at the finish.
        tl.fromTo(".tl-flag", { opacity: 0, rotation: -25, scale: 0.6 }, { opacity: 1, rotation: 0, scale: 1, duration: 0.15, ease: "back.out(2)" }, 3.55).to({}, { duration: 0.08 });

        // The race bar under the board fills across the whole section.
        tl.fromTo(".tl-progress", { scaleX: 0 }, { scaleX: 1, duration: tl.duration(), ease: "none" }, 0);

        return () => el.classList.remove("is-live");
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  const current = lap >= 0 && lap < 3 ? LAPS[lap] : lap === 3 ? LAPS[2] : null;

  return (
    // The pin goes on this margin-free wrapper: pinning the inset, rounded
    // section itself made it snap wider (a big layout shift) on phones.
    <div ref={root} className="tl">
    <section aria-labelledby="tl-title" className="relative mx-2 overflow-clip rounded-[2rem] bg-rc-night text-rc-paper sm:mx-4">
      <div className="tl-stage mx-auto grid min-h-[100svh] max-w-6xl grid-cols-1 content-center gap-5 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-8">
        {/* Circuit */}
        <div className="relative lg:col-span-7">
          <span
            aria-hidden="true"
            className="tl-only font-poster pointer-events-none absolute -top-6 right-0 select-none text-[clamp(7rem,20vw,16rem)] leading-none text-rc-almond/[0.07]"
          >
            {lap < 0 ? "00" : `0${Math.min(3, lap + (lap === 3 ? 0 : 1))}`}
          </span>
          <h2 id="tl-title" className="sr-only">
            The story in three laps: {LAPS.map((l) => l.word).join(", ")}
          </h2>

          {/* Start lights */}
          <div aria-hidden="true" className="tl-only mb-2 flex items-center gap-3">
            <svg viewBox="0 0 150 30" className="h-7 w-auto">
              {[0, 1, 2, 3, 4].map((k) => (
                <circle key={k} className="tl-light" cx={15 + k * 30} cy="15" r="11" fill="var(--rc-deep)" stroke="var(--rc-ink)" strokeWidth="3" />
              ))}
            </svg>
            <span className="tl-go font-heading text-lg font-semibold tracking-[-0.02em] text-rc-almond opacity-0">Lights out.</span>
          </div>

          <svg viewBox="66 24 666 444" className="h-auto w-full" role="img" aria-label="A top-down race circuit with three racing lines, one per chapter">
            {/* Kerbs: white base, red dashes, then asphalt on top */}
            <path d={TRACK} fill="none" stroke="var(--rc-paper)" strokeWidth="46" strokeLinejoin="round" />
            <path d={TRACK} fill="none" stroke="var(--rc-foil)" strokeWidth="46" strokeLinejoin="round" strokeDasharray="10 10" />
            <path className="tl-track" d={TRACK} fill="none" stroke="var(--rc-deep)" strokeWidth="36" strokeLinejoin="round" />
            <path d={TRACK} fill="none" stroke="var(--rc-blue-700)" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="6 10" />

            {/* Start / finish line */}
            <g transform="translate(330 422)">
              {Array.from({ length: 12 }, (_, k) => (
                <rect key={k} x={(k % 2) * 6} y={Math.floor(k / 2) * 6} width="6" height="6" fill={(k + Math.floor(k / 2)) % 2 ? "var(--rc-paper)" : "var(--rc-night)"} />
              ))}
            </g>

            {/* One racing line per lap (all visible without motion) */}
            {LAPS.map((l) => (
              <path key={l.word} className="tl-line" d={TRACK} fill="none" stroke={l.color} strokeWidth={l.width} strokeLinecap="round" strokeLinejoin="round" />
            ))}

            {/* The car: the capsule mascot from above, eyes forward */}
            <g className="tl-car tl-only" transform="translate(330 440)">
              <rect x="-24" y="-14" width="48" height="28" rx="14" fill="var(--rc-almond)" stroke="var(--rc-night)" strokeWidth="3" />
              <circle cx="10" cy="-5.5" r="3.6" fill="var(--rc-night)" />
              <circle cx="10" cy="5.5" r="3.6" fill="var(--rc-night)" />
              <circle cx="11.2" cy="-6.6" r="1.1" fill="var(--rc-paper)" />
              <circle cx="11.2" cy="4.4" r="1.1" fill="var(--rc-paper)" />
            </g>

            {/* Finish flag */}
            <g className="tl-flag tl-only" transform="translate(300 380)" opacity="0">
              <rect x="0" y="0" width="3" height="40" fill="var(--rc-paper)" />
              {Array.from({ length: 12 }, (_, k) => (
                <rect key={k} x={3 + (k % 4) * 7} y={Math.floor(k / 4) * 7} width="7" height="7" fill={(k + Math.floor(k / 4)) % 2 ? "var(--rc-paper)" : "var(--rc-ink)"} />
              ))}
            </g>
          </svg>
        </div>

        {/* Timing board */}
        <div className="flex flex-col justify-center lg:col-span-5">
          <div className="rounded-[1.25rem] bg-rc-ink p-5 ring-1 ring-rc-almond/10">
            <div className="flex items-center justify-between border-b border-rc-almond/10 pb-3 text-sm">
              <span className="text-rc-almond">The road to RCintel</span>
              <span className="tl-only font-mono tabular-nums text-rc-foil">{lap < 0 ? "On the grid" : lap === 3 ? "Finished" : `Lap ${lap + 1}/3`}</span>
            </div>
            <ol className="mt-2 hidden lg:block">
              {LAPS.map((l, i) => {
                const state = lap > i || lap === 3 ? "done" : lap === i ? "now" : "next";
                return (
                  <li key={l.word} className={cn("tl-row flex items-center gap-3 rounded-lg px-2 py-3 font-mono text-sm transition-colors duration-300", state === "now" && "bg-rc-deep")}>
                    <span className="w-5 tabular-nums text-rc-blue-300">{i + 1}</span>
                    <span className="h-3 w-1.5 rounded-sm" style={{ backgroundColor: l.color }} />
                    <span className="flex-1 font-heading text-base font-semibold tracking-[-0.01em] text-rc-paper">{l.word}</span>
                    <span className="tl-state flex items-center gap-1.5 text-xs">
                      {state === "done" ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-rc-foil" weight="bold" />
                          <span className="text-rc-foil">Done</span>
                        </>
                      ) : state === "now" ? (
                        <span className="flex items-center gap-1.5 text-rc-almond">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rc-almond" />
                          On track
                        </span>
                      ) : (
                        <span className="text-rc-blue-300/50">Waiting</span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ol>
            <div aria-hidden="true" className="tl-only mt-3 h-1 overflow-clip rounded-full bg-rc-deep">
              <div className="tl-progress h-full origin-left scale-x-0 rounded-full bg-gradient-to-r from-rc-blue-300 via-rc-foil to-rc-paper" />
            </div>
          </div>

          {/* Current chapter (motion) */}
          <div aria-live="polite" className="tl-only mt-5 min-h-[10rem] lg:mt-7">
            {current ? (
              <div key={current.word} className="animate-[rc-fade-in_0.45s_ease-out]">
                <p className="text-sm text-rc-blue-300">{lap === 3 ? "Chequered flag" : `Lap ${lap + 1}`}</p>
                <p className="mt-2 font-poster text-[clamp(3rem,8vw,6.5rem)] uppercase leading-[0.9]">
                  {lap === 3 ? (
                    <Image
                      src="/brand/rcintel-signature-foil-for-dark.svg"
                      alt="RCintel"
                      width={480}
                      height={210}
                      loading="eager"
                      unoptimized
                      className="h-[1.6em] w-auto"
                    />
                  ) : (
                    <>
                      {current.word}
                      <span style={{ color: current.color }}>.</span>
                    </>
                  )}
                </p>
                <p className="mt-3 max-w-md text-base leading-relaxed text-rc-blue-300 sm:text-lg">
                  {lap === 3 ? "Three laps, one studio: RCintel opens in January 2027." : current.text}
                </p>
                {lap < 3 ? (
                  <p className="mt-4 inline-flex items-center gap-2 rounded-md bg-rc-ink px-3 py-1.5 font-mono text-xs uppercase tracking-[0.12em] text-rc-almond ring-1 ring-rc-almond/15">
                    <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: current.color }} />
                    {current.pit}
                  </p>
                ) : null}
              </div>
            ) : (
              <div>
                <p className="text-sm text-rc-blue-300">On the grid</p>
                <p className="mt-2 font-poster text-[clamp(3rem,8vw,6.5rem)] uppercase leading-[0.9]">Three laps.</p>
                <p className="mt-3 max-w-md text-base leading-relaxed text-rc-blue-300 sm:text-lg">Keep scrolling: the story so far, one lap at a time.</p>
              </div>
            )}
          </div>

          {/* Static version of the chapters (no motion) */}
          <ul className="tl-static mt-8 space-y-6">
            {LAPS.map((l, i) => (
              <li key={l.word}>
                <p className="text-sm text-rc-blue-300">Lap {i + 1}</p>
                <p className="font-poster text-5xl uppercase">
                  {l.word}
                  <span style={{ color: l.color }}>.</span>
                </p>
                <p className="mt-2 text-base leading-relaxed text-rc-blue-300">{l.text}</p>
                <p className="mt-2 font-mono text-xs uppercase tracking-[0.12em] text-rc-almond">{l.pit}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
    </div>
  );
}
