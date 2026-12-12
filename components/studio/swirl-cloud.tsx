/**
 * Hand-drawn style cartoon clouds with spiral curls: puffy lobes, an ink
 * outline and curls that turn slowly. Drawn from simple maths (bumps around
 * an ellipse, spirals inside), so every cloud is crisp at any size.
 * Motion lives in globals.css (.sc-bob, .sc-curl) and stops for reduced motion.
 */

type CloudSpec = {
  w: number;
  h: number;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  bumps: number;
  seed: number;
  /** Curls inside the cloud: x, y, radius, turns */
  curls: [number, number, number, number][];
  /** Optional wisp that trails off one side: start x, y, radius */
  tail?: [number, number, number];
};

const SPECS: CloudSpec[] = [
  { w: 320, h: 210, cx: 160, cy: 112, rx: 118, ry: 64, bumps: 11, seed: 7, curls: [[108, 104, 24, 1.6], [176, 94, 30, 1.8], [222, 128, 16, 1.4]] },
  { w: 200, h: 150, cx: 100, cy: 80, rx: 70, ry: 44, bumps: 8, seed: 19, curls: [[86, 78, 22, 1.7], [128, 92, 12, 1.3]] },
  { w: 380, h: 170, cx: 170, cy: 90, rx: 132, ry: 46, bumps: 13, seed: 31, curls: [[118, 88, 20, 1.6], [196, 82, 24, 1.7], [252, 98, 14, 1.4]], tail: [318, 96, 34] },
];

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

function outline(c: CloudSpec) {
  const rand = rng(c.seed);
  const pts: [number, number][] = [];
  for (let i = 0; i < c.bumps; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / c.bumps + (rand() - 0.5) * 0.22;
    const j = 1 + (rand() - 0.5) * 0.14;
    pts.push([c.cx + c.rx * Math.cos(a) * j, c.cy + c.ry * Math.sin(a) * j]);
  }
  // Points run clockwise, so a small clockwise arc between two of them bulges outward.
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 1; i <= pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x, y] = pts[i % pts.length];
    const chord = Math.hypot(x - x0, y - y0);
    const rad = chord * (0.56 + rand() * 0.12);
    d += ` A${r1(rad)} ${r1(rad)} 0 0 1 ${r1(x)} ${r1(y)}`;
  }
  return d + " Z";
}

function spiral(x: number, y: number, R: number, turns: number, phase = 0) {
  const steps = 44;
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const th = phase + t * turns * 2 * Math.PI;
    const rad = R * (0.08 + 0.92 * t);
    d += `${i ? " L" : "M"}${r1(x + rad * Math.cos(th))} ${r1(y + rad * Math.sin(th))}`;
  }
  return d;
}

const PATHS = SPECS.map((c) => ({
  body: outline(c),
  curls: c.curls.map(([x, y, R, t], i) => ({ d: spiral(x, y, R, t, i * 1.3), x, y })),
  tail: c.tail ? spiral(c.tail[0], c.tail[1], c.tail[2], 1.15, Math.PI) : null,
}));

export function SwirlCloud({ variant = 0, className, spin = true }: { variant?: 0 | 1 | 2; className?: string; spin?: boolean }) {
  const c = SPECS[variant];
  const p = PATHS[variant];
  return (
    <svg viewBox={`0 0 ${c.w} ${c.h}`} className={className} aria-hidden="true" focusable="false">
      <g fill="none" stroke="var(--rc-night)" strokeLinecap="round" strokeLinejoin="round">
        {p.tail && <path d={p.tail} strokeWidth={4} className={spin ? "sc-curl" : undefined} style={{ transformOrigin: `${c.tail![0]}px ${c.tail![1]}px` }} />}
        <path d={p.body} fill="var(--rc-card)" strokeWidth={4} />
        {p.curls.map((k, i) => (
          <path
            key={i}
            d={k.d}
            strokeWidth={3.2}
            className={spin ? "sc-curl" : undefined}
            style={{ transformOrigin: `${k.x}px ${k.y}px`, animationDelay: `${-i * 1.7}s`, animationDuration: `${8 + i * 2}s` }}
          />
        ))}
      </g>
    </svg>
  );
}
