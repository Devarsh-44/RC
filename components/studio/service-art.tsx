import Image from "next/image";

/**
 * Full-size artwork for each service slide. Container-query units (cqw), so
 * the parent must be `@container` with a size. Brand tokens only.
 */

export const SERVICE_GROUND: Record<string, string> = {
  brand: "var(--rc-almond)",
  product: "var(--rc-paper)",
  web: "var(--rc-deep)",
  systems: "var(--rc-night)",
  data: "var(--rc-ink)",
};

function BrandArt() {
  const swatches = ["var(--rc-night)", "var(--rc-deep)", "var(--rc-blue)", "var(--rc-blue-300)", "var(--rc-almond)", "var(--rc-paper)", "var(--rc-foil)"];
  return (
    <div className="absolute inset-0 flex flex-col justify-between rounded-[2cqw] bg-rc-night p-[5cqw]">
      <div className="flex items-start justify-between">
        <Image src="/brand/rcintel-signature-foil-for-dark.svg" alt="" width={360} height={156} className="h-auto w-[36cqw]" />
        <Image src="/brand/rcintel-badge.svg" alt="" width={120} height={120} className="h-[13cqw] w-[13cqw]" />
      </div>
      <div>
        <p className="font-heading text-[2cqw] text-rc-blue-300">Colour system, 7 tokens</p>
        <div className="mt-[1.5cqw] flex h-[9cqw] gap-[1cqw]">
          {swatches.map((c) => (
            <span key={c} className="flex-1 rounded-[1cqw] ring-1 ring-rc-paper/10" style={{ backgroundColor: c }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function ProductArt() {
  return (
    <div className="absolute inset-0 grid grid-cols-[22%_1fr] gap-[2cqw] rounded-[2cqw] bg-rc-card p-[3cqw] shadow-rc-paper ring-1 ring-rc-deep/10">
      <div className="flex flex-col gap-[1.6cqw] rounded-[1.4cqw] bg-rc-deep/6 p-[2cqw]">
        <span className="h-[2.4cqw] w-[60%] rounded-full bg-rc-night" />
        {[78, 64, 70, 52, 66].map((w, i) => (
          <span key={i} className="h-[1.4cqw] rounded-full bg-rc-deep/20" style={{ width: `${w}%` }} />
        ))}
      </div>
      <div className="grid grid-rows-[auto_1fr_1fr] gap-[2cqw]">
        <div>
          <p className="font-heading text-[4.4cqw] font-semibold leading-none tracking-[-0.03em] text-rc-night">Good morning.</p>
          <p className="mt-[1cqw] text-[1.8cqw] text-rc-blue-700">Three things need your attention today.</p>
        </div>
        <div className="grid grid-cols-3 gap-[1.6cqw]">
          {["var(--rc-almond)", "var(--rc-blue)", "var(--rc-night)"].map((c, i) => (
            <div key={i} className="flex flex-col justify-end rounded-[1.4cqw] p-[1.6cqw]" style={{ backgroundColor: c }}>
              <span className={i === 2 ? "h-[1.2cqw] w-1/2 rounded-full bg-rc-paper/70" : "h-[1.2cqw] w-1/2 rounded-full bg-rc-night/40"} />
            </div>
          ))}
        </div>
        <div className="rounded-[1.4cqw] bg-rc-deep/6 p-[1.6cqw]">
          <svg viewBox="0 0 200 50" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
            <path d="M0 40 C 30 38, 40 20, 70 24 S 120 36, 140 18 S 180 8, 200 12" fill="none" style={{ stroke: "var(--rc-blue)" }} strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function WebArt() {
  return (
    <div className="absolute inset-0 overflow-clip rounded-[2cqw] bg-rc-night">
      {/* 12-column grid behind the type */}
      <div aria-hidden="true" className="absolute inset-[4cqw] grid grid-cols-12 gap-[1.2cqw]">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className="bg-rc-blue/8" />
        ))}
      </div>
      <div className="absolute inset-[4cqw] flex flex-col justify-between">
        <p className="text-[1.8cqw] text-rc-blue-300">12 columns, 1.2cqw gutters</p>
        <p className="font-heading text-[11cqw] font-semibold leading-[0.9] tracking-[-0.05em] text-rc-paper">
          Aa<span className="text-rc-foil">.</span>
        </p>
        <div className="flex items-end justify-between">
          <p className="max-w-[45%] text-[1.9cqw] leading-snug text-rc-blue-300">Sora for display, Plus Jakarta Sans for reading.</p>
          <span className="rounded-full bg-rc-almond px-[2.4cqw] py-[1.2cqw] text-[1.8cqw] font-medium text-rc-night">Start a project</span>
        </div>
      </div>
    </div>
  );
}

function SystemsArt() {
  const steps = [4, 8, 12, 16, 24, 32, 48];
  return (
    <div className="absolute inset-0 flex flex-col justify-between rounded-[2cqw] bg-rc-deep p-[5cqw] font-mono text-rc-almond">
      <p className="text-[1.8cqw] text-rc-blue-300">space.scale</p>
      <div className="flex items-end gap-[3cqw]">
        {steps.map((s) => (
          <div key={s} className="flex flex-col items-center gap-[1cqw]">
            <span className="block w-[3cqw] rounded-[0.4cqw] bg-rc-foil" style={{ height: `${s * 0.6}cqw` }} />
            <span className="text-[1.6cqw]">{s}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-[1.5cqw] text-[1.6cqw]">
        <span className="text-rc-blue-300">--ease-out</span>
        <span>cubic-bezier(.23, 1, .32, 1)</span>
        <span className="text-rc-blue-300">--radius-card</span>
        <span>1.25rem</span>
      </div>
    </div>
  );
}

function DataArt() {
  return (
    <div className="rc-grid-dark absolute inset-0 flex flex-col justify-between rounded-[2cqw] bg-rc-ink p-[5cqw]">
      <div className="flex items-center justify-between text-[1.8cqw] text-rc-blue-300">
        <span>Sector times, live</span>
        <span className="tabular-nums text-rc-foil">Lap 34 of 57</span>
      </div>
      <svg viewBox="0 0 200 60" preserveAspectRatio="none" className="h-[45%] w-full" aria-hidden="true">
        <polyline points="0,44 20,40 40,42 60,30 80,34 100,22 120,26 140,18 160,24 180,12 200,16" fill="none" style={{ stroke: "var(--rc-blue)" }} strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <polyline points="0,50 20,48 40,49 60,44 80,46 100,40 120,42 140,36 160,40 180,32 200,34" fill="none" style={{ stroke: "var(--rc-foil)" }} strokeWidth="1.5" strokeDasharray="4 5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="grid grid-cols-3 gap-[2cqw] font-heading tabular-nums text-rc-paper">
        {[
          ["Sector 1", "28.4"],
          ["Sector 2", "31.9"],
          ["Sector 3", "24.1"],
        ].map(([k, v]) => (
          <div key={k} className="border-t border-rc-almond/15 pt-[1.4cqw]">
            <p className="text-[1.6cqw] text-rc-blue-300">{k}</p>
            <p className="text-[4.6cqw] font-semibold leading-none tracking-[-0.03em]">{v}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const ART: Record<string, () => React.ReactElement> = {
  brand: BrandArt,
  product: ProductArt,
  web: WebArt,
  systems: SystemsArt,
  data: DataArt,
};

export function ServiceArt({ id }: { id: string }) {
  const Art = ART[id];
  return Art ? <Art /> : null;
}
