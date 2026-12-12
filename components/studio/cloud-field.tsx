import { SwirlCloud } from "@/components/studio/swirl-cloud";

export type CloudSpot = { variant: 0 | 1 | 2; className: string; delay: number; depth: number };

/** Clouds that sit in the open colour around a hero picture. */
export const HERO_CLOUDS: CloudSpot[] = [
  { variant: 0, className: "left-[-6%] top-[14%] w-[34vw] md:left-[-2%] md:top-[10%] md:w-[19vw]", delay: 0, depth: 0.6 },
  { variant: 2, className: "bottom-[8%] right-[-10%] w-[46vw] md:bottom-[6%] md:right-[-3%] md:w-[24vw]", delay: -2.2, depth: 1 },
  { variant: 1, className: "hidden md:block bottom-[12%] left-[4%] w-[12vw]", delay: -4.1, depth: 0.4 },
  { variant: 1, className: "hidden md:block right-[6%] top-[8%] w-[10vw]", delay: -1.3, depth: 0.5 },
];

/** Clouds around a framed picture lower down a page. */
export const BLEED_CLOUDS: CloudSpot[] = [
  { variant: 2, className: "left-[-14%] top-[6%] w-[52vw] md:left-[-4%] md:top-[8%] md:w-[24vw]", delay: -1, depth: 0.7 },
  { variant: 0, className: "bottom-[4%] right-[-12%] w-[40vw] md:bottom-[6%] md:right-[-2%] md:w-[20vw]", delay: -3, depth: 1 },
  { variant: 1, className: "hidden md:block bottom-[10%] left-[6%] w-[11vw]", delay: -5, depth: 0.4 },
];

/** Flat swirl clouds drawn in the brand ink, bobbing slowly (still for reduced motion). */
export function CloudField({ spots, className }: { spots: CloudSpot[]; className: string }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {spots.map((c, i) => (
        <div key={i} className={`${className} absolute ${c.className}`}>
          <div className="sc-bob" style={{ animationDelay: `${c.delay}s` }}>
            <SwirlCloud variant={c.variant} className="h-auto w-full drop-shadow-[0_10px_14px_rgba(31,42,54,0.14)]" />
          </div>
        </div>
      ))}
    </div>
  );
}
