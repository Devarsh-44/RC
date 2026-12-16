import Link from "next/link";
import Image from "next/image";
import { MnShell } from "./shell";
import { ABOUT, DESK_NOTES, STUDIO_INFO } from "@/lib/studio-data";
import { body, btnObsidian, grid, h1, h2, label, nn, pearlTile, textLink, tile } from "./ui";

export function MantissaAbout() {
  const links = [
    { href: STUDIO_INFO.instagram, label: `Instagram ${STUDIO_INFO.instagramHandle}` },
    { href: STUDIO_INFO.linkedin, label: "LinkedIn" },
    { href: STUDIO_INFO.github, label: "GitHub" },
    { href: STUDIO_INFO.portfolio, label: "Personal portfolio" },
  ];

  return (
    <MnShell>
      <div className={`${grid} auto-rows-[minmax(120px,auto)]`}>
        <section aria-labelledby="about-h" className={`${tile} justify-between md:col-span-6 xl:col-span-8 xl:row-span-2`}>
          <p className={label}>About</p>
          <h1 id="about-h" className={`${h1} mn-rise max-w-[10em]`}>
            Hi, I&apos;m {STUDIO_INFO.founder.split(" ")[0]}.
          </h1>
          <p className={`${body} text-[18px] leading-[28px] text-mn-pearl/90`}>{ABOUT.statement}</p>
        </section>

        <figure className="relative min-h-[420px] overflow-hidden rounded-[22px] border border-mn-ash/20 bg-mn-graphite md:col-span-3 xl:col-span-4 xl:row-span-3">
          <Image src="/about/poster-devarsh.jpg" alt={`A poster with ${STUDIO_INFO.founder}'s name set large behind a portrait`} fill sizes="(min-width: 1280px) 400px, (min-width: 768px) 45vw, 100vw" className="object-cover" />
          <figcaption className={`${label} absolute bottom-5 left-5 rounded-full bg-mn-obsidian/80 px-3 py-1.5 text-mn-pearl`}>
            {STUDIO_INFO.founder} · {STUDIO_INFO.founderRole}
          </figcaption>
        </figure>

        <section aria-labelledby="why-h" className={`${pearlTile} md:col-span-3 xl:col-span-4`}>
          <p className={`${label} text-mn-obsidian/60`}>Why a studio</p>
          <h2 id="why-h" className="font-display text-[30px] leading-[1.1]">No gap between design and build.</h2>
          <p className="text-[15px] leading-[24px] text-mn-obsidian/80">{ABOUT.whyStudio}</p>
        </section>

        <section aria-labelledby="name-h" className={`${tile} md:col-span-6 xl:col-span-4`}>
          <p className={label}>The name</p>
          <p id="name-h" className="font-display text-[40px] leading-none">
            2<span className="text-mn-neon">.</span>30103
          </p>
          <p className="text-[15px] leading-[24px] text-mn-pearl/85">{ABOUT.why}</p>
        </section>

        <section aria-labelledby="notes-h" className={`${tile} md:col-span-6 xl:col-span-8`}>
          <p id="notes-h" className={label}>How I work</p>
          <ol className="grid gap-6 md:grid-cols-3">
            {DESK_NOTES.map((n, i) => (
              <li key={n.title} className="grid content-start gap-2 border-t border-mn-ash/20 pt-4">
                <span className={label}>{nn(i)}</span>
                <span className="text-[17px] font-medium">{n.title}</span>
                <span className="text-[14px] leading-[22px] text-mn-pearl/75">{n.body}</span>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="facts-h" className={`${tile} md:col-span-6 xl:col-span-4`}>
          <p id="facts-h" className={label}>Facts</p>
          <dl className="grid gap-4">
            {ABOUT.facts.map((f) => (
              <div key={f.label} className="grid gap-1 border-t border-mn-ash/20 pt-3">
                <dt className={label}>{f.label}</dt>
                <dd className="text-[16px]">{f.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="time-h" className={`${pearlTile} mn-paper md:col-span-6 xl:col-span-8`}>
          <p id="time-h" className={`${label} text-mn-obsidian/60`}>So far</p>
          <ol className="grid gap-0">
            {ABOUT.timeline.map((t) => (
              <li key={t.when} className="grid grid-cols-[96px_1fr] gap-4 border-b border-mn-obsidian/10 py-3 last:border-b-0 sm:grid-cols-[120px_1fr]">
                <span className="font-mono text-[12px] uppercase tracking-[0.1em] text-mn-obsidian/60">{t.when}</span>
                <span className="text-[16px] leading-[24px]">{t.what}</span>
              </li>
            ))}
          </ol>
        </section>

        <figure className="relative min-h-[260px] overflow-hidden rounded-[22px] border border-mn-ash/20 bg-mn-graphite md:col-span-3 xl:col-span-4">
          <Image src="/about/desk-sketch.jpg" alt={`${STUDIO_INFO.founder} in a brown hoodie, sketching in a notebook at a desk`} fill sizes="(min-width: 1280px) 400px, (min-width: 768px) 45vw, 100vw" className="object-cover" />
        </figure>

        <section aria-labelledby="find-h" className={`${tile} md:col-span-3 xl:col-span-4`}>
          <p id="find-h" className={label}>Find me</p>
          <ul className="grid gap-3">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className={`text-[16px] ${textLink}`}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="cta-h" className={`${pearlTile} justify-between md:col-span-6 xl:col-span-8`}>
          <h2 id="cta-h" className={`${h2} max-w-[14em]`}>
            Got something that has to be exact?
          </h2>
          <Link href="/start" className={btnObsidian}>
            Start a project
          </Link>
        </section>
      </div>
    </MnShell>
  );
}
