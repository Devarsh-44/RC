import Link from "next/link";
import { STUDIO_INFO } from "@/lib/studio-data";
import { label, textLink } from "./ui";

/** Footer: one graphite tile, then the board's mono line underneath. */
const PAGES = [
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/media", label: "Media" },
  { href: "/start", label: "Start a project" },
];

const ELSEWHERE = [
  { href: STUDIO_INFO.instagram, label: "Instagram" },
  { href: STUDIO_INFO.linkedin, label: "LinkedIn" },
  { href: STUDIO_INFO.github, label: "GitHub" },
];

export function MnFooter() {
  return (
    <footer className="bg-mn-obsidian px-3 pb-6 pt-4 text-mn-pearl sm:px-5">
      <div className="mx-auto grid max-w-[1240px] gap-8 rounded-[22px] border border-mn-ash/20 bg-mn-graphite p-6 sm:p-10 md:grid-cols-12">
        <div className="flex flex-col gap-6 md:col-span-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/mantissa/mantissa-stacked-pearl.svg" alt="Mantissa" width={150} height={123} className="h-auto w-[150px]" />
          <p className="font-display max-w-[16em] text-[clamp(26px,2.6vw,34px)] leading-[1.15]">
            The small thing that makes the whole thing exact.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 md:col-span-6 md:grid-cols-3">
          <div className="grid content-start gap-3">
            <p className={label}>Pages</p>
            {PAGES.map((p) => (
              <Link key={p.href} href={p.href} className="w-fit text-[15px] text-mn-pearl/90 hover:text-mn-pearl">
                {p.label}
              </Link>
            ))}
          </div>
          <div className="grid content-start gap-3">
            <p className={label}>Elsewhere</p>
            {ELSEWHERE.map((p) => (
              <a key={p.href} href={p.href} target="_blank" rel="noopener noreferrer" className="w-fit text-[15px] text-mn-pearl/90 hover:text-mn-pearl">
                {p.label}
              </a>
            ))}
          </div>
          <div className="col-span-2 grid content-start gap-3 md:col-span-1">
            <p className={label}>Write</p>
            <a href={`mailto:${STUDIO_INFO.email}`} className={`w-fit break-all text-[15px] ${textLink}`}>
              {STUDIO_INFO.email}
            </a>
            <p className="text-[15px] text-mn-ash">{STUDIO_INFO.location}</p>
          </div>
        </nav>
      </div>
      <div className={`${label} mx-auto mt-5 flex max-w-[1240px] justify-between px-1`}>
        <span>Mantissa · Design studio</span>
        <span>© 2026</span>
      </div>
    </footer>
  );
}
