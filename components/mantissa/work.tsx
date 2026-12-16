import { MnShell } from "./shell";
import { CaseTile } from "./case-tile";
import { CASE_STUDIES } from "@/lib/studio-data";
import { body, grid, h1, label, pearlTile, tile } from "./ui";

/** /work: every case study as a bento tile. The projects are unchanged. */
export function MantissaWork() {
  const [lead, second, third, ...rest] = CASE_STUDIES;
  const years = CASE_STUDIES.map((s) => Number(s.year)).filter(Boolean);
  const since = years.length ? Math.min(...years) : 2024;

  return (
    <MnShell>
      <div className={grid}>
        <section aria-labelledby="work-h" className={`${tile} justify-between md:col-span-6 xl:col-span-8`}>
          <p className={label}>Work</p>
          <h1 id="work-h" className={`${h1} mn-rise`}>
            Case studies
          </h1>
          <p className={`${body} text-mn-pearl/85`}>Brand systems, products and websites, each told end to end: the problem, the decisions and what shipped.</p>
        </section>
        <section aria-label="Count" className={`${pearlTile} justify-between md:col-span-6 xl:col-span-4`}>
          <p className={`${label} text-mn-obsidian/60`}>Since {since}</p>
          <p className="font-display text-[clamp(72px,9vw,128px)] leading-none">{String(CASE_STUDIES.length).padStart(2, "0")}</p>
          <p className="text-[15px] text-mn-obsidian/70">Projects, designed and built by one person.</p>
        </section>

        {lead && <CaseTile study={lead} index={0} size="lg" className="md:col-span-6 xl:col-span-8 xl:row-span-2" />}
        {second && <CaseTile study={second} index={1} className="md:col-span-3 xl:col-span-4" />}
        {third && <CaseTile study={third} index={2} className="md:col-span-3 xl:col-span-4" />}
        {rest.map((s, i) => (
          <CaseTile key={s.slug} study={s} index={i + 3} className="md:col-span-3 xl:col-span-4" />
        ))}
      </div>
    </MnShell>
  );
}
