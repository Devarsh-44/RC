"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { CaseStudyScreen } from "@/lib/studio-data";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The live product, page by page. A browser frame shows the full-length
 * capture of the chosen page; while the section is pinned (CSS sticky) the
 * page scrolls inside the frame with your scroll, top to bottom. The phone
 * view of the same page sits over the frame's corner on large screens.
 * Choosing another page wipes it in from the top.
 *
 * Reduced motion (CSS motion-reduce variants): no pinning; the frame scrolls
 * natively instead.
 */
export function ScreensViewer({ screens, site }: { screens: CaseStudyScreen[]; site: string }) {
  const [active, setActive] = useState(0);
  const section = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const progress = useRef(0);

  // Scroll the active page inside the frame as the section passes.
  useEffect(() => {
    const el = section.current;
    const vp = viewport.current;
    if (!el || !vp) return;
    if (prefersReducedMotion()) return; // CSS (motion-reduce:) unpins and lets the frame scroll
    const apply = () => {
      const img = vp.querySelector<HTMLElement>("[data-screen-active] [data-shot]");
      if (!img) return;
      const travel = Math.max(0, img.offsetHeight - vp.clientHeight);
      img.style.transform = `translate3d(0, ${(-travel * progress.current).toFixed(1)}px, 0)`;
    };
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        progress.current = self.progress;
        apply();
      },
      onRefresh: apply,
    });
    const ro = new ResizeObserver(apply);
    ro.observe(vp);
    // Lazy captures have no height until they load: re-apply when one does.
    vp.addEventListener("load", apply, true);
    return () => {
      st.kill();
      ro.disconnect();
      vp.removeEventListener("load", apply, true);
    };
  }, []);

  // Wipe the newly chosen page in, at the current scroll depth.
  useEffect(() => {
    const vp = viewport.current;
    if (!vp) return;
    const layer = vp.querySelector<HTMLElement>("[data-screen-active]");
    const img = layer?.querySelector<HTMLElement>("[data-shot]");
    if (img && !prefersReducedMotion()) {
      const travel = Math.max(0, img.offsetHeight - vp.clientHeight);
      img.style.transform = `translate3d(0, ${(-travel * progress.current).toFixed(1)}px, 0)`;
    }
    if (!layer || prefersReducedMotion()) return;
    const tl = gsap
      .timeline()
      .fromTo(layer, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.75, ease: "expo.out", clearProps: "clipPath" });
    const phone = section.current?.querySelector("[data-phone-active]");
    // clearProps hands visibility back to the classes once the entrance is done
    if (phone) tl.fromTo(phone, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "expo.out", clearProps: "opacity,transform" }, 0.1);
    return () => {
      tl.kill();
    };
  }, [active]);

  const screen = screens[active];

  return (
    <section
      ref={section}
      aria-labelledby="sv-title"
      className="relative mx-auto h-[200vh] max-w-6xl px-4 pt-28 sm:px-6 lg:h-[260vh] lg:px-8 motion-reduce:h-auto"
    >
      <div className="sticky top-20 lg:top-24 motion-reduce:static">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
          {/* Page picker */}
          <div className="lg:col-span-4">
            <h2 id="sv-title" className="font-heading text-3xl font-semibold tracking-[-0.03em] text-rc-paper sm:text-4xl">
              The product, page by page
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-rc-blue-300">
              Real captures of the live site. Pick a page, then keep scrolling to move through it.
            </p>
            <div role="tablist" aria-label="Pages" className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:block lg:space-y-1 lg:overflow-visible lg:px-0">
              {screens.map((s, i) => (
                <button
                  key={s.label}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-controls="sv-frame"
                  onClick={() => setActive(i)}
                  className={cn(
                    "group flex shrink-0 cursor-pointer items-baseline gap-3 rounded-full border px-4 py-2 text-left text-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue lg:w-full lg:rounded-xl lg:border-transparent lg:px-3 lg:py-2.5",
                    i === active
                      ? "border-rc-almond bg-rc-almond text-rc-night lg:bg-rc-deep lg:text-rc-paper"
                      : "border-rc-almond/20 text-rc-almond hover:border-rc-almond/50 lg:text-rc-blue-300 lg:hover:bg-rc-deep/50 lg:hover:text-rc-paper"
                  )}
                >
                  <span className={cn("hidden tabular-nums lg:inline", i === active ? "text-rc-foil" : "text-rc-blue-300/60")}>{pad(i + 1)}</span>
                  <span className="lg:text-base">{s.label}</span>
                </button>
              ))}
            </div>
            <p aria-live="polite" className="mt-5 hidden max-w-sm text-base leading-relaxed text-rc-paper lg:block">
              {screen.note}
            </p>
          </div>

          {/* Browser frame */}
          <div className="relative lg:col-span-8">
            <div id="sv-frame" className="overflow-clip rounded-[1rem] bg-rc-deep ring-1 ring-rc-almond/15 shadow-rc-preview">
              <div className="flex items-center gap-3 border-b border-rc-almond/10 px-4 py-2.5">
                <span aria-hidden="true" className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rc-almond/25" />
                  <span className="h-2.5 w-2.5 rounded-full bg-rc-almond/25" />
                  <span className="h-2.5 w-2.5 rounded-full bg-rc-almond/25" />
                </span>
                <span className="min-w-0 flex-1 truncate rounded-full bg-rc-night/60 px-3 py-1 text-center font-mono text-xs text-rc-blue-300">
                  {site} / {screen.label.toLowerCase()}
                </span>
              </div>
              <div
                ref={viewport}
                className="relative aspect-[16/10] overflow-clip bg-rc-paper motion-reduce:overflow-y-auto"
              >
                {screens.map((s, i) => (
                  <div
                    key={s.label}
                    {...(i === active ? { "data-screen-active": "" } : {})}
                    className={cn("absolute inset-x-0 top-0", i === active ? "z-10 motion-reduce:relative" : "pointer-events-none z-0 opacity-0")}
                  >
                    <div data-shot className="will-change-transform">
                      <Image
                        src={s.desk.src}
                        alt={s.desk.alt}
                        width={s.desk.width}
                        height={s.desk.height}
                        sizes="(min-width: 1024px) 66vw, 100vw"
                        className="block h-auto w-full"
                        loading={i === 0 ? "eager" : "lazy"}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Phone view of the same page */}
            {screens.map((s, i) =>
              s.phone ? (
                <div
                  key={s.label}
                  {...(i === active ? { "data-phone-active": "" } : {})}
                  aria-hidden={i !== active}
                  className={cn(
                    "absolute -bottom-8 -right-4 hidden w-[23%] overflow-clip rounded-[1.6rem] border-[5px] border-rc-ink bg-rc-ink shadow-rc-preview xl:-right-10 lg:block",
                    i === active ? "z-20" : "pointer-events-none z-0 opacity-0"
                  )}
                >
                  <div className="relative overflow-clip rounded-[1.2rem]" style={{ aspectRatio: `${s.phone.width} / ${s.phone.height}` }}>
                    <Image src={s.phone.src} alt={s.phone.alt} fill sizes="300px" quality={90} className="object-cover object-top" />
                  </div>
                </div>
              ) : null
            )}
            <p className="mt-3 text-sm leading-relaxed text-rc-blue-300 lg:hidden">{screen.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
