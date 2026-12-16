import Link from "next/link";
import Image from "next/image";
import { FloatingNav } from "@/components/studio/floating-nav";
import { StudioFooter } from "@/components/studio/studio-footer";
import { NameDigits } from "@/components/mantissa/name-digits";
import { STUDIO_INFO } from "@/lib/studio-data";

/**
 * Mantissa home, ported from the approved bento preview
 * (/mnt/project-files/mantissa/homepage/index.html, brand book v1.1):
 * a 12-column bento on obsidian, graphite tiles, 20px gaps, 22px radius,
 * no shadows. Neon twice on the first screen: the logo's point and the
 * decimal point in the name tile. One motion moment: the digits.
 */

const label = "font-mono text-xs uppercase leading-4 tracking-[0.08em] text-mn-ash";
const tile = "flex min-w-0 flex-col gap-6 rounded-[22px] bg-mn-graphite p-6 sm:p-8";
const h2 = "font-display text-[40px] leading-[46px]";
const body = "max-w-[36em] text-[17px] leading-[26px] text-mn-pearl";

const SERVICES = [
  { name: "Branding", line: "Wordmark, type, colour, the system." },
  { name: "UI/UX", line: "Products people open every day." },
  { name: "SaaS dashboards", line: "Dense data that reads at a glance." },
  { name: "Motion", line: "One fast moment. The rest still." },
];

const STATS = [
  { n: "2019", what: "Data from" },
  { n: "0", what: "Ads" },
  { n: "0", what: "Accounts needed" },
];

export function MantissaHome() {
  return (
    <div className="mn-grain flex min-h-screen flex-col bg-mn-obsidian text-mn-pearl">
      <noscript>
        <style>{".mn-digits .mn-d{opacity:1!important;transform:none!important}"}</style>
      </noscript>
      <FloatingNav />

      <main id="top" className="flex-1 px-4 pb-12 pt-28 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-6xl auto-rows-[minmax(180px,auto)] grid-cols-1 gap-4 md:grid-cols-6 md:gap-5 xl:grid-cols-12">
          {/* Hero: the one soft fall, obsidian to graphite. */}
          <section
            aria-labelledby="hero-h"
            className="flex min-w-0 flex-col justify-between gap-10 rounded-[22px] border border-mn-ash/25 bg-[linear-gradient(180deg,var(--color-mn-obsidian)_0%,var(--color-mn-graphite)_100%)] p-6 sm:p-12 md:col-span-6 xl:col-span-8 xl:row-span-2"
          >
            <p className={label}>Design studio · India</p>
            <h1 id="hero-h" className="font-display max-w-[11.5em] text-[clamp(48px,6.2vw,96px)] leading-[1.04] text-mn-pearl">
              I design the details a fan would check.
            </h1>
            <div className="grid gap-8">
              <p className={body}>
                Brand systems, interfaces and the motion between them. One person, from the first sketch to the shipped screen.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/work/ri360" className="inline-flex h-12 items-center rounded-full bg-mn-pearl px-6 text-[15px] font-medium text-mn-obsidian hover:bg-white">
                  See RI360
                </Link>
                <Link href="/start" className="inline-flex h-12 items-center rounded-full border border-mn-ash px-6 text-[15px] font-medium text-mn-pearl hover:border-mn-pearl">
                  Start a project
                </Link>
              </div>
            </div>
          </section>

          {/* The name */}
          <section aria-labelledby="name-h" className={`${tile} md:col-span-6 xl:col-span-4 xl:row-span-2`}>
            <div className="flex items-start justify-between gap-4">
              <p className={label}>01 / The name</p>
              <p className={label}>man-TISS-uh</p>
            </div>
            <div className="mt-auto">
              <p className={`${label} mb-4`}>log 200 =</p>
              <NameDigits />
            </div>
            <p id="name-h" className={body}>
              The 2 says how big. The 30103 says which number. The digits after the point are the mantissa, the part that makes it exact. The studio is named after them.
            </p>
          </section>

          {/* Case 01 */}
          <section id="work" aria-labelledby="work-h" className={`${tile} md:col-span-6 xl:col-span-8 xl:row-span-2`}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex gap-12">
                <p className={label}>
                  2026<span className="block text-mn-pearl">RaceIntel360</span>
                </p>
                <p className={label}>
                  Industry<span className="block text-mn-pearl">Motorsport</span>
                </p>
              </div>
              <span aria-label="Case 1" className={`${label} grid h-10 w-10 place-items-center rounded-full border border-mn-ash/25 text-mn-pearl`}>
                01
              </span>
            </div>
            <div className="grid flex-1 items-end gap-8 md:grid-cols-2">
              <div className="grid gap-6">
                <h2 id="work-h" className="font-display text-[clamp(48px,4.4vw,64px)] leading-[1.06]">
                  RI360
                </h2>
                <p className={body}>
                  A free F1 analysis app. I built it and designed it end to end: race traces, tyre-degradation models, a fitted pace model and a strategy simulator. It updates after every race.
                </p>
                <p className="flex flex-wrap gap-x-6 gap-y-2">
                  <Link href="/work/ri360" className={`${label} text-mn-pearl hover:underline hover:underline-offset-4`}>
                    Read the case study
                  </Link>
                  <a href="https://ri360.vercel.app" target="_blank" rel="noopener noreferrer" className={`${label} text-mn-pearl hover:underline hover:underline-offset-4`}>
                    ri360.vercel.app ↗
                  </a>
                </p>
              </div>
              <Link href="/work/ri360" className="block overflow-hidden rounded-[14px] border border-mn-ash/25">
                <Image
                  src="/work/ri360/cover.webp"
                  alt="RI360 overview: 175,606 laps, one pit wall, beside a race trace from Le Castellet 2021"
                  width={1440}
                  height={900}
                  sizes="(min-width: 1280px) 480px, (min-width: 768px) 45vw, 100vw"
                  className="h-auto w-full"
                />
              </Link>
            </div>
            <div className="grid grid-cols-3 border-t border-mn-ash/25">
              {STATS.map((s, i) => (
                <div key={s.what} className={i ? "border-l border-mn-ash/25 pl-4 pt-4" : "pt-4"}>
                  <p className="font-display text-[40px] leading-[1.05]">{s.n}</p>
                  <p className={`${label} mt-1.5`}>{s.what}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Services */}
          <section id="services" aria-labelledby="what-h" className={`${tile} md:col-span-3 xl:col-span-4`}>
            <p id="what-h" className={label}>02 / What I do</p>
            <ul className="mt-auto border-t border-mn-ash/25">
              {SERVICES.map((s, i) => (
                <li key={s.name} className="grid grid-cols-[32px_1fr] gap-2 border-b border-mn-ash/25 py-3">
                  <span className={label}>{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <strong className="block font-medium">{s.name}</strong>
                    <span className="text-sm leading-[22px] text-mn-ash">{s.line}</span>
                  </span>
                </li>
              ))}
            </ul>
            <Link href="/services" className={`${label} text-mn-pearl hover:underline hover:underline-offset-4`}>
              All services
            </Link>
          </section>

          {/* Beyond the track */}
          <section aria-labelledby="any-h" className={`${tile} md:col-span-3 xl:col-span-4`}>
            <p className={label}>03 / Beyond the track</p>
            <h2 id="any-h" className={`${h2} mt-auto`}>
              Not only motorsport.
            </h2>
            <p className="text-sm leading-[22px] text-mn-pearl">
              Motorsport is where I go deepest. In any other industry I do the same work: find the detail its own people check, and get that right first.
            </p>
            <Link href="/work" className={`${label} text-mn-pearl hover:underline hover:underline-offset-4`}>
              All case studies
            </Link>
          </section>

          {/* How I work */}
          <section aria-labelledby="how-h" className={`${tile} md:col-span-3 xl:col-span-6`}>
            <p className={label}>04 / How I work</p>
            <h2 id="how-h" className={`${h2} mt-auto`}>
              The whole system, not one logo.
            </h2>
            <p className={body}>Wordmark, type, colour, screens and motion get designed together, so they hold up together.</p>
          </section>

          {/* Contact */}
          <section id="contact" aria-labelledby="talk-h" className={`${tile} md:col-span-3 xl:col-span-6`}>
            <p className={label}>05 / Start a project</p>
            <h2 id="talk-h" className={`${h2} mt-auto`}>
              Tell me what has to be exact.
            </h2>
            <dl className={`${label} grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5`}>
              <dt>Email</dt>
              <dd className="min-w-0 break-all text-mn-pearl">
                <a href={`mailto:${STUDIO_INFO.email}`} className="hover:underline hover:underline-offset-4">
                  {STUDIO_INFO.email}
                </a>
              </dd>
              <dt>Instagram</dt>
              <dd className="text-mn-pearl">
                <a href={STUDIO_INFO.instagram} target="_blank" rel="noopener noreferrer" className="hover:underline hover:underline-offset-4">
                  {STUDIO_INFO.instagramHandle}
                </a>
              </dd>
              <dt>Based in</dt>
              <dd className="text-mn-pearl">India</dd>
            </dl>
            <Link href="/start" className="inline-flex h-12 w-fit items-center rounded-full bg-mn-pearl px-6 text-[15px] font-medium text-mn-obsidian hover:bg-white">
              Start a project
            </Link>
          </section>
        </div>
      </main>

      <StudioFooter />
    </div>
  );
}
