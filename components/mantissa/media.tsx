import Image from "next/image";
import { MnShell } from "./shell";
import { CAROUSELS, FILMS, POSTERS, REELS } from "@/lib/media-data";
import { body, grid, h1, label, pearlTile, tile } from "./ui";

/**
 * /media: films, reels, posters and carousels as bento tiles. Nothing plays
 * on its own (one fast moment per page); every video has its controls.
 */
export function MantissaMedia() {
  return (
    <MnShell>
      <div className={grid}>
        <section aria-labelledby="media-h" className={`${tile} justify-between md:col-span-6 xl:col-span-8`}>
          <p className={label}>Media</p>
          <h1 id="media-h" className={`${h1} mn-rise`}>
            Films and posters
          </h1>
          <p className={`${body} text-mn-pearl/85`}>Launch films, reels, posters and carousels, made in each project&apos;s own type and colours.</p>
        </section>
        <section aria-label="What is here" className={`${pearlTile} justify-end md:col-span-6 xl:col-span-4`}>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
            {[
              ["Films", FILMS.length],
              ["Reels", REELS.length],
              ["Posters", POSTERS.length],
              ["Carousels", CAROUSELS.length],
            ].map(([k, v]) => (
              <div key={k} className="border-t border-mn-obsidian/15 pt-3">
                <dt className={`${label} text-mn-obsidian/60`}>{k}</dt>
                <dd className="font-display text-[44px] leading-none">{String(v).padStart(2, "0")}</dd>
              </div>
            ))}
          </dl>
        </section>

        {FILMS.map((f) => (
          <figure key={f.src} className={`${tile} md:col-span-6 xl:col-span-12`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className={label}>{f.kicker}</p>
              <h2 className="font-display text-[28px] leading-[1.1]">{f.title}</h2>
            </div>
            <video
              controls
              preload="none"
              playsInline
              poster={f.poster}
              width={f.width}
              height={f.height}
              aria-describedby={`${f.src}-d`}
              className="h-auto w-full rounded-[14px] border border-mn-ash/20 bg-mn-obsidian"
            >
              <source src={f.src} type="video/mp4" />
            </video>
            <figcaption className="grid gap-2 md:grid-cols-2 md:gap-8">
              <span className="text-[15px] leading-[24px]">{f.caption}</span>
              <span id={`${f.src}-d`} className="text-[14px] leading-[22px] text-mn-pearl/70">
                {f.description}
              </span>
            </figcaption>
          </figure>
        ))}

        {REELS.map((r) => (
          <figure key={r.src} className={`${tile} md:col-span-3 xl:col-span-4`}>
            <div className="flex items-baseline justify-between gap-2">
              <p className={label}>Reel</p>
              <p className={label}>{r.length}</p>
            </div>
            <video
              controls
              preload="none"
              playsInline
              poster={r.poster}
              width={r.width}
              height={r.height}
              className="mx-auto h-auto w-full max-w-[320px] rounded-[14px] border border-mn-ash/20 bg-mn-obsidian"
            >
              <source src={r.src} type="video/mp4" />
            </video>
            <figcaption className="mt-auto grid gap-1">
              <span className="text-[16px] font-medium">{r.title}</span>
              <span className="text-[14px] leading-[22px] text-mn-pearl/70">{r.caption}</span>
              <span className="sr-only">{r.description}</span>
            </figcaption>
          </figure>
        ))}

        {POSTERS.map((p) => (
          <figure key={p.src} className={`${pearlTile} md:col-span-3 xl:col-span-4`}>
            <div className="flex items-baseline justify-between gap-2">
              <p className={`${label} text-mn-obsidian/60`}>Poster</p>
              <p className={`${label} text-mn-obsidian/60`}>{p.year}</p>
            </div>
            <Image src={p.src} alt={p.alt} width={p.width} height={p.height} sizes="(min-width: 1280px) 340px, (min-width: 768px) 45vw, 100vw" className="h-auto w-full rounded-[14px]" />
            <figcaption className="mt-auto grid gap-1">
              <span className="text-[16px] font-medium">{p.title}</span>
              <span className="text-[14px] leading-[22px] text-mn-obsidian/70">{p.caption}</span>
            </figcaption>
          </figure>
        ))}

        {CAROUSELS.map((c) => (
          <figure key={c.src} className={`${tile} md:col-span-6 xl:col-span-12`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className={label}>
                Carousel · {c.slides} slides · {c.year}
              </p>
              <h2 className="font-display text-[28px] leading-[1.1]">{c.title}</h2>
            </div>
            <div className="overflow-x-auto rounded-[14px] border border-mn-ash/20" tabIndex={0} aria-label={`${c.title}, scroll sideways for every slide`}>
              <Image src={c.src} alt={c.alt} width={c.width} height={c.height} sizes="1500px" className="h-[clamp(260px,34vw,440px)] w-auto max-w-none" />
            </div>
            <figcaption className="text-[15px] leading-[24px] text-mn-pearl/80">{c.caption}</figcaption>
          </figure>
        ))}
      </div>
    </MnShell>
  );
}
