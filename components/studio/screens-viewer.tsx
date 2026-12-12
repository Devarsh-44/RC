"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { CaseStudyScreen } from "@/lib/studio-data";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

/** How much scroll each page gets while the section is pinned (in vh). */
const segVh = (s: CaseStudyScreen) => (s.desk.height / s.desk.width > 0.7 ? 110 : 45);

/**
 * The live product, page by page. On large screens the section pins (CSS
 * sticky) and your scroll walks through the pages: each page gets its own
 * stretch, the tabs fill like a progress bar, a page taller than the frame
 * scrolls inside it, and the next page wipes in when its stretch begins.
 * The frame and phone rise into place as the section arrives.
 * Phones and reduced motion get no pinning: tap a page, and tall pages scroll
 * inside the frame natively.
 */
export function ScreensViewer({ screens, site }: { screens: CaseStudyScreen[]; site: string }) {
  const [active, setActive] = useState(0);
  const section = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const local = useRef(0);
  const activeRef = useRef(0);
  const stRef = useRef<ScrollTrigger | null>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);

  const segs = screens.map(segVh);
  const total = segs.reduce((a, b) => a + b, 0);
  const starts = segs.map((_, i) => segs.slice(0, i).reduce((a, b) => a + b, 0) / total);

  // Pinned walk through the pages (large screens with motion only).
  useEffect(() => {
    const el = section.current;
    const vp = viewport.current;
    if (!el || !vp || prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const apply = () => {
        const img = vp.querySelector<HTMLElement>("[data-screen-active] [data-shot]");
        if (!img) return;
        const travel = Math.max(0, img.offsetHeight - vp.clientHeight);
        img.style.transform = `translate3d(0, ${(-travel * local.current).toFixed(1)}px, 0)`;
      };
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const p = self.progress;
          let i = screens.length - 1;
          while (i > 0 && p < starts[i]) i--;
          const segEnd = i + 1 < screens.length ? starts[i + 1] : 1;
          local.current = Math.min(1, Math.max(0, (p - starts[i]) / (segEnd - starts[i])));
          bars.current.forEach((b, j) => {
            if (b) b.style.transform = `scaleX(${j < i ? 1 : j === i ? local.current : 0})`;
          });
          if (i !== activeRef.current) {
            activeRef.current = i;
            setActive(i);
          }
          apply();
        },
        onRefresh: apply,
      });
      stRef.current = st;

      // The frame and phone rise into place as the section arrives, and the
      // phone drifts a little while pinned.
      const phones = el.querySelectorAll("[data-phone]");
      gsap.fromTo(frame.current, { y: 90, scale: 0.9, opacity: 0.35 }, { y: 0, scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "top 15%", scrub: true } });
      gsap.fromTo(phones, { xPercent: 40, rotate: 7 }, { xPercent: 0, rotate: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "top 10%", scrub: true } });
      gsap.fromTo(phones, { y: 30 }, { y: -40, ease: "none", immediateRender: false, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true } });

      const ro = new ResizeObserver(apply);
      ro.observe(vp);
      // Lazy captures have no height until they load: re-apply when one does.
      vp.addEventListener("load", apply, true);
      return () => {
        stRef.current = null;
        ro.disconnect();
        vp.removeEventListener("load", apply, true);
      };
    });
    return () => mm.revert();
    // starts is derived from screens, which never change on a page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Wipe the newly chosen page in, at the current scroll depth.
  useEffect(() => {
    const vp = viewport.current;
    if (!vp) return;
    const layer = vp.querySelector<HTMLElement>("[data-screen-active]");
    const img = layer?.querySelector<HTMLElement>("[data-shot]");
    if (img && stRef.current) {
      const travel = Math.max(0, img.offsetHeight - vp.clientHeight);
      img.style.transform = `translate3d(0, ${(-travel * local.current).toFixed(1)}px, 0)`;
    }
    if (!layer || prefersReducedMotion()) return;
    const tl = gsap
      .timeline()
      .fromTo(layer, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.75, ease: "expo.out", clearProps: "clipPath" });
    const phone = section.current?.querySelector("[data-phone-active] > div");
    if (phone) tl.fromTo(phone, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "expo.out", clearProps: "opacity,transform" }, 0.1);
    return () => {
      tl.kill();
    };
  }, [active]);

  // While pinned, a tab jumps the scroll to that page's stretch.
  const choose = (i: number) => {
    const st = stRef.current;
    if (st) {
      const top = st.start + (starts[i] + 0.02) * (st.end - st.start);
      window.scrollTo({ top, behavior: "smooth" });
    }
    activeRef.current = i;
    setActive(i);
  };

  const screen = screens[active];

  return (
    <section
      ref={section}
      aria-labelledby="sv-title"
      className="relative mx-auto max-w-[88rem] px-4 pt-28 sm:px-6 lg:h-[var(--sv-h)] lg:px-8 motion-reduce:lg:h-auto"
      style={{ ["--sv-h" as string]: `calc(100vh + ${total}vh)` }}
    >
      <div className="lg:sticky lg:top-24 lg:flex lg:h-[calc(100svh-6rem)] lg:items-center motion-reduce:lg:static motion-reduce:lg:block motion-reduce:lg:h-auto">
        <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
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
                  onClick={() => choose(i)}
                  className={cn(
                    "group relative flex shrink-0 cursor-pointer items-baseline gap-3 rounded-full border px-4 py-2 text-left text-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue lg:w-full lg:rounded-xl lg:border-transparent lg:px-3 lg:py-2.5",
                    i === active
                      ? "border-rc-almond bg-rc-almond text-rc-night lg:bg-rc-deep lg:text-rc-paper"
                      : "border-rc-almond/20 text-rc-almond hover:border-rc-almond/50 lg:text-rc-blue-300 lg:hover:bg-rc-deep/50 lg:hover:text-rc-paper"
                  )}
                >
                  <span className={cn("hidden tabular-nums lg:inline", i === active ? "text-rc-foil" : "text-rc-blue-300/60")}>{pad(i + 1)}</span>
                  <span className="lg:text-base">{s.label}</span>
                  {/* Scroll progress through this page while pinned */}
                  <span aria-hidden="true" className="pointer-events-none absolute inset-x-3 bottom-1 hidden h-px overflow-clip bg-rc-almond/10 lg:block motion-reduce:lg:hidden">
                    <span ref={(n) => { bars.current[i] = n; }} className="block h-full origin-left scale-x-0 bg-rc-foil" />
                  </span>
                </button>
              ))}
            </div>
            <p aria-live="polite" className="mt-5 hidden max-w-sm text-base leading-relaxed text-rc-paper lg:block">
              {screen.note}
            </p>
          </div>

          {/* Browser frame */}
          <div ref={frame} className="relative lg:col-span-8">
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
                data-native-scroll=""
                className="relative aspect-[16/10] overflow-y-auto bg-rc-paper [scrollbar-width:thin] lg:overflow-clip motion-reduce:lg:overflow-y-auto"
              >
                {screens.map((s, i) => (
                  <div
                    key={s.label}
                    {...(i === active ? { "data-screen-active": "" } : {})}
                    className={cn(
                      "inset-x-0 top-0",
                      i === active ? "relative z-10 lg:absolute motion-reduce:lg:relative" : "pointer-events-none absolute z-0 opacity-0"
                    )}
                  >
                    <div data-shot className="will-change-transform">
                      <Image
                        src={s.desk.src}
                        alt={s.desk.alt}
                        width={s.desk.width}
                        height={s.desk.height}
                        sizes="(min-width: 1408px) 920px, (min-width: 1024px) 66vw, 100vw"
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
                  data-phone=""
                  {...(i === active ? { "data-phone-active": "" } : {})}
                  aria-hidden={i !== active}
                  className={cn(
                    "absolute -bottom-8 -right-4 hidden w-[23%] overflow-clip rounded-[1.6rem] border-[5px] border-rc-ink bg-rc-ink shadow-rc-preview xl:-right-10 lg:block",
                    i === active ? "z-20" : "pointer-events-none z-0 opacity-0"
                  )}
                >
                  <div className="relative overflow-clip rounded-[1.2rem] bg-rc-ink" style={{ aspectRatio: `${s.phone.width} / ${s.phone.height}` }}>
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
