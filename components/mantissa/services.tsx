import Link from "next/link";
import { MnShell } from "./shell";
import { CASE_STUDIES, SERVICES, type CaseStudy } from "@/lib/studio-data";
import { body, btnLine, btnObsidian, grid, h1, label, nn, pearlTile, textLink, tile } from "./ui";

/** /start?type= ids for each service. */
const START_TYPE: Record<string, string> = { brand: "brand", product: "product", web: "website", systems: "system", data: "data" };

export function MantissaServices() {
  return (
    <MnShell>
      <div className={grid}>
        <section aria-labelledby="svc-h" className={`${tile} justify-between md:col-span-6 xl:col-span-8`}>
          <p className={label}>Services</p>
          <h1 id="svc-h" className={`${h1} mn-rise max-w-[10em]`}>
            The whole system, not one logo.
          </h1>
          <p className={`${body} text-mn-pearl/85`}>Five ways to work with Mantissa. Each one is designed and built by the same person, so nothing gets lost between the idea and the shipped thing.</p>
        </section>
        <nav aria-label="Services on this page" className={`${tile} md:col-span-6 xl:col-span-4`}>
          <p className={label}>On this page</p>
          <ol className="border-t border-mn-ash/20">
            {SERVICES.map((s, i) => (
              <li key={s.id} className="border-b border-mn-ash/20">
                <a href={`#${s.id}`} className="group grid grid-cols-[32px_1fr_auto] items-center gap-2 py-3 text-[15px]">
                  <span className={label}>{nn(i)}</span>
                  {s.title}
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-mn-neon opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100" />
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {SERVICES.map((s, i) => {
          const light = i % 2 === 1;
          const work = s.work.map((slug) => CASE_STUDIES.find((c) => c.slug === slug)).filter((c): c is CaseStudy => Boolean(c));
          return (
            <article key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="contents">
              <div className={`${light ? pearlTile : tile} scroll-mt-32 md:col-span-6 xl:col-span-5`}>
                <div className="flex items-start justify-between gap-4">
                  <p className={`${label} ${light ? "text-mn-obsidian/60" : ""}`}>{nn(i)} / Service</p>
                </div>
                <h2 id={`${s.id}-h`} className="font-display text-[clamp(34px,3.4vw,48px)] leading-[1.06]">
                  {s.title}
                </h2>
                <p className={`text-[16px] leading-[26px] ${light ? "text-mn-obsidian/80" : "text-mn-pearl/85"}`}>{s.line}</p>
                <div className="grid gap-2">
                  <p className={`${label} ${light ? "text-mn-obsidian/60" : ""}`}>Good for</p>
                  <ul className="grid gap-1.5">
                    {s.goodFor.map((g) => (
                      <li key={g} className={`text-[14px] leading-[22px] ${light ? "text-mn-obsidian/75" : "text-mn-pearl/75"}`}>
                        {g}
                      </li>
                    ))}
                  </ul>
                </div>
                {work.length > 0 && (
                  <p className="text-[14px]">
                    <span className={`${label} mr-2 ${light ? "text-mn-obsidian/60" : ""}`}>Seen in</span>
                    {work.map((c, k) => (
                      <span key={c.slug}>
                        {k > 0 && ", "}
                        <Link href={`/work/${c.slug}`} className={textLink}>
                          {c.shortTitle}
                        </Link>
                      </span>
                    ))}
                  </p>
                )}
                <Link href={`/start?type=${START_TYPE[s.id] ?? "unsure"}`} className={`${light ? btnObsidian : btnLine} mt-auto`}>
                  Start a {s.title.toLowerCase()} project
                </Link>
              </div>
              <div className={`${tile} md:col-span-6 xl:col-span-7`}>
                <p className={label}>What you get</p>
                <ol className="border-t border-mn-ash/20">
                  {s.includes.map((inc, k) => (
                    <li key={inc.title} className="grid grid-cols-[32px_1fr] gap-2 border-b border-mn-ash/20 py-4">
                      <span className={label}>{nn(k)}</span>
                      <span>
                        <span className="block text-[16px] font-medium">{inc.title}</span>
                        <span className="mt-1 block text-[14px] leading-[22px] text-mn-pearl/70">{inc.detail}</span>
                      </span>
                    </li>
                  ))}
                </ol>
                <p className="mt-auto flex gap-3 text-[15px] leading-[24px]">
                  <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-mn-pearl" />
                  {s.outcome}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </MnShell>
  );
}
