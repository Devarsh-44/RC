import Link from "next/link";
import Image from "next/image";
import type { CaseStudy } from "@/lib/studio-data";
import { label, nn } from "./ui";

/**
 * A case study as a bento tile. The project itself (title, cover, words)
 * stays exactly as it was; only the frame is Mantissa.
 */
export function CaseTile({ study, index, size = "md", className = "" }: { study: CaseStudy; index: number; size?: "lg" | "md"; className?: string }) {
  const lg = size === "lg";
  const img = study.cover ?? study.intro ?? study.plate ?? study.screens?.[0]?.desk;
  return (
    <Link
      href={`/work/${study.slug}`}
      className={`group relative flex min-w-0 flex-col gap-5 overflow-hidden rounded-[22px] border border-mn-ash/20 bg-mn-graphite p-5 text-mn-pearl transition-colors duration-300 hover:border-mn-ash/50 sm:p-6 ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <p className={label}>
          {study.year}
          <span className="mt-1 block normal-case tracking-normal text-mn-pearl/80">{study.category}</span>
        </p>
        <span className={`${label} relative grid h-9 w-9 shrink-0 place-items-center rounded-full border border-mn-ash/30 text-mn-pearl`}>
          {nn(index)}
          {/* Brand book: a small neon dot marks the hovered item. */}
          <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-mn-neon opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100" />
        </span>
      </div>

      {img ? (
        <div className={`overflow-hidden rounded-[14px] border border-mn-ash/20 bg-mn-obsidian ${lg ? "" : "aspect-[16/10]"}`}>
          <Image
            src={img.src}
            alt={img.alt}
            width={img.width}
            height={img.height}
            sizes={lg ? "(min-width: 1280px) 780px, (min-width: 768px) 90vw, 100vw" : "(min-width: 1280px) 380px, (min-width: 768px) 45vw, 100vw"}
            className={`w-full transition-transform duration-300 ease-out group-hover:scale-[1.015] ${lg ? "h-auto" : "h-full object-cover object-top"}`}
          />
        </div>
      ) : (
        <div className="grid aspect-[16/10] place-items-center rounded-[14px] border border-mn-ash/20 bg-mn-obsidian">
          <span className="font-display text-[44px] text-mn-pearl/80">{study.shortTitle.slice(0, 1)}</span>
        </div>
      )}

      <div className="mt-auto grid gap-3">
        <h3 className={`font-display leading-[1.08] ${lg ? "text-[clamp(34px,3.6vw,52px)]" : "text-[28px]"}`}>{study.shortTitle}</h3>
        {lg && <p className="max-w-[40em] text-[16px] leading-[26px] text-mn-pearl/85">{study.summary}</p>}
        <ul className="flex flex-wrap gap-1.5">
          {study.tags.map((t) => (
            <li key={t} className="rounded-full border border-mn-ash/30 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-mn-ash">
              {t}
            </li>
          ))}
        </ul>
      </div>
    </Link>
  );
}
