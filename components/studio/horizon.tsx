"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { prefersReducedMotion } from "@/lib/gsap";
import { setCurtainActive } from "@/lib/horizon";

/**
 * "Sketch to live" page transition: the studio's promise, from first sketch
 * to live product, played in a second.
 *
 *  1. A slate sheet with the layout grid slides up over the page.
 *  2. The next page is sketched on it in thin almond lines: the nav pill,
 *     its name pencilled in faint type, two lines of copy and a row of cards.
 *     The corner tag reads "sketch".
 *  3. The route changes behind the sheet.
 *  4. Live: the name fills in, the cards take the brand colours and the tag
 *     flips to "live", then the sheet lifts away to show the real page.
 *
 * The browser's Back and Forward buttons skip it (they are not clicks).
 * Only transforms and opacity animate, through the Web Animations API, so it
 * runs on the compositor and keeps moving while the next page builds.
 * Project thumbnails ([data-morph-src]) and colour-flood links ([data-flood])
 * keep their own transitions. A link to the page you're on scrolls to the top.
 * Mounted once in the root layout, so it survives every navigation.
 */

const LABELS: Record<string, string> = {
  "/": "Home",
  "/work": "Case studies",
  "/services": "Services",
  "/about": "About",
  "/start": "Start a project",
};

function labelFor(path: string) {
  if (LABELS[path]) return LABELS[path];
  if (path.startsWith("/work/")) return "Case study";
  return "RCintel";
}

const CARD_FILLS = ["bg-rc-blue", "bg-rc-almond", "bg-rc-foil"];

export function Horizon() {
  const root = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLParagraphElement>(null);
  const fill = useRef<HTMLParagraphElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const pathRef = useRef(pathname);
  const waiters = useRef<((p: string) => void)[]>([]);
  const busy = useRef(false);

  // Tell pending navigations when the route has actually changed.
  useEffect(() => {
    pathRef.current = pathname;
    waiters.current.forEach((w) => w(pathname));
  }, [pathname]);

  useEffect(() => {
    const waitForPath = (target: string) =>
      new Promise<void>((resolve) => {
        if (pathRef.current === target) return resolve();
        const done = (p: string) => {
          if (p !== target) return;
          waiters.current = waiters.current.filter((w) => w !== done);
          clearTimeout(t);
          resolve();
        };
        const t = window.setTimeout(() => {
          waiters.current = waiters.current.filter((w) => w !== done);
          resolve();
        }, 5000);
        waiters.current.push(done);
      });

    // Web Animations (transform / opacity only) run on the compositor, so the
    // gantry keeps moving even while the new page is being built on the main
    // thread. (Driving it from JavaScript made it freeze mid-drop.)
    const play = (el: Element, keyframes: Keyframe[], ms: number, delay = 0, easing = "cubic-bezier(0.16, 1, 0.3, 1)") =>
      el.animate(keyframes, { duration: ms, delay, easing, fill: "both" }); // "both": hold the first frame during the delay
    const all = (anims: Animation[]) => Promise.all(anims.map((x) => x.finished.catch(() => undefined)));
    let pending: string | null = null; // a click made while a transition runs

    const go = async (href: string) => {
      const url = new URL(href, location.href);
      busy.current = true;
      setCurtainActive(true);

      const r = root.current!;
      const sheet = r.querySelector<HTMLElement>(".sk-sheet")!;
      const strokesX = [...r.querySelectorAll<HTMLElement>(".sk-x")];
      const strokesY = [...r.querySelectorAll<HTMLElement>(".sk-y")];
      const fills = [...r.querySelectorAll<HTMLElement>(".sk-fill")];
      const tagSketch = r.querySelector<HTMLElement>(".sk-tag-sketch")!;
      const tagLive = r.querySelector<HTMLElement>(".sk-tag-live")!;
      const l = label.current!;
      const f = fill.current!;
      l.textContent = f.textContent = labelFor(url.pathname);
      r.style.visibility = "visible";
      const ease = "cubic-bezier(0.16, 1, 0.3, 1)";

      // 1-2. The sheet slides up; the sketch draws itself line by line.
      const cover = [
        play(sheet, [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }], 520, 0, "cubic-bezier(0.76, 0, 0.24, 1)"),
        ...strokesX.map((x, i) => play(x, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], 420, 260 + i * 55, ease)),
        ...strokesY.map((x, i) => play(x, [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], 420, 380 + i * 70, ease)),
        play(l, [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }], 560, 280, ease),
        play(tagSketch, [{ opacity: 0 }, { opacity: 1 }], 200, 300, "linear"),
      ];

      // 3. Start the route change while the sketch is drawing: the new page
      //    builds behind the sheet instead of after it.
      window.setTimeout(() => router.push(url.pathname + url.search + url.hash), 120);
      await Promise.all([all(cover), waitForPath(url.pathname)]);
      // two frames so the new page has painted under the sheet
      await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));

      // 4. Live: colour and type fill the sketch, then the sheet lifts away.
      const live = [
        play(f, [{ opacity: 0, transform: "translateY(12%)" }, { opacity: 1, transform: "translateY(0)" }], 320, 0, ease),
        play(l, [{ opacity: 1 }, { opacity: 0 }], 200, 0, "linear"),
        ...fills.map((x, i) => play(x, [{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "scale(1)" }], 320, i * 60, ease)),
        play(tagSketch, [{ opacity: 1 }, { opacity: 0 }], 120, 0, "linear"),
        play(tagLive, [{ opacity: 0 }, { opacity: 1 }], 160, 100, "linear"),
      ];
      await all(live);
      await all([play(sheet, [{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }], 620, 120, "cubic-bezier(0.76, 0, 0.24, 1)")]);
      r.style.visibility = "hidden";
      [sheet, ...strokesX, ...strokesY, ...fills, tagSketch, tagLive, l, f].forEach((el) => el.getAnimations().forEach((x) => x.cancel()));
      setCurtainActive(false);
      busy.current = false;

      // Someone clicked another link mid-transition: take them there now.
      const next = pending;
      pending = null;
      if (next && new URL(next, location.href).pathname !== location.pathname) go(next);
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      if (a.querySelector("[data-morph-src]")) return; // project morph handles these
      if (a.hasAttribute("data-flood")) return; // project colour flood handles these
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      // Same page: a plain link to it (like the logo on the home page) goes
      // back to the top; hash links are left to the browser.
      if (url.pathname === location.pathname) {
        if (!url.hash) {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
        }
        return;
      }
      if (prefersReducedMotion()) return;
      e.preventDefault();
      if (busy.current) {
        pending = url.href;
        return;
      }
      router.prefetch(url.pathname);
      go(url.href);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none invisible fixed inset-0 z-[90] overflow-clip">
      <div className="sk-sheet rc-grid-dark absolute inset-0 bg-rc-night will-change-transform">
        <div className="relative mx-auto h-full max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* nav pill */}
          <span className="sk-x absolute inset-x-4 top-4 h-14 origin-left rounded-full border border-rc-almond/35 sm:inset-x-6 lg:inset-x-8" />

          {/* sketch / live tag */}
          <span className="absolute left-4 top-24 font-mono text-xs uppercase tracking-[0.18em] sm:left-6 lg:left-8">
            <span className="sk-tag-sketch absolute text-rc-almond/60">sketch</span>
            <span className="sk-tag-live absolute text-rc-foil opacity-0">live</span>
          </span>

          {/* the page name: pencilled in first, then filled */}
          <div className="absolute inset-x-4 top-[30%] sm:inset-x-6 lg:inset-x-8">
            <div className="relative">
              <p
                ref={label}
                className="font-heading text-[clamp(2.75rem,8vw,6.5rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-rc-almond/25 [clip-path:inset(0_100%_0_0)]"
              />
              <p
                ref={fill}
                className="absolute inset-0 font-heading text-[clamp(2.75rem,8vw,6.5rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-rc-paper opacity-0"
              />
            </div>
            <span className="sk-x mt-6 block h-px w-[58%] origin-left bg-rc-almond/40" />
            <span className="sk-x mt-3 block h-px w-[38%] origin-left bg-rc-almond/40" />
          </div>

          {/* a row of cards */}
          <div className="absolute inset-x-4 bottom-[8%] top-[64%] grid grid-cols-3 gap-3 sm:inset-x-6 lg:inset-x-8">
            {CARD_FILLS.map((c) => (
              <span key={c} className="sk-y relative block origin-bottom rounded-[1.25rem] border border-rc-almond/35">
                <span className={`sk-fill absolute inset-0 rounded-[1.25rem] opacity-0 ${c}`} />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
