"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { prefersReducedMotion } from "@/lib/gsap";
import { setCurtainActive } from "@/lib/horizon";

/**
 * "Lights out" page transition, after a Formula 1 race start.
 *
 *  1. Five gantry columns drop in from the top, left to right, closing over
 *     the page like shutters. Each carries a light pod.
 *  2. As each column lands its red light comes on: one, two, three, four,
 *     five, with the destination's name underneath.
 *  3. The route changes behind the gantry.
 *  4. Lights out: all five go dark at once, and the columns race away
 *     downward, left to right, uncovering the new page.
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

const COLUMNS = 5;

export function Horizon() {
  const root = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLParagraphElement>(null);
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
      const cols = [...r.querySelectorAll<HTMLElement>(".lo-col")];
      const lights = [...r.querySelectorAll<HTMLElement>(".lo-light")];
      const l = label.current!;
      l.textContent = labelFor(url.pathname);
      r.style.visibility = "visible";

      // 1-2. Gantry drops in left to right; each light comes on as its column lands.
      const step = 60;
      const cover = [
        ...cols.map((c, i) => play(c, [{ transform: "translateY(-101%)" }, { transform: "translateY(0)" }], 450, i * step)),
        ...lights.map((x, i) => play(x, [{ opacity: 0, transform: "scale(0.4)" }, { opacity: 1, transform: "scale(1)" }], 140, 140 + i * step, "cubic-bezier(0.34, 1.8, 0.64, 1)")),
        play(l, [{ opacity: 0, transform: "translateY(60%)" }, { opacity: 1, transform: "translateY(0)" }], 400, 200),
      ];

      // 3. Start the route change while the gantry is still dropping: the new
      //    page builds behind it instead of after it.
      window.setTimeout(() => router.push(url.pathname + url.search + url.hash), 120);
      await Promise.all([all(cover), waitForPath(url.pathname)]);
      // two frames so the new page has painted under the gantry
      await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));

      // 4. Lights out, all at once, then the columns race away downward.
      const exit = [
        ...lights.map((x) => play(x, [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.85)" }], 60, 50, "linear")),
        play(l, [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-40%)" }], 200, 80, "cubic-bezier(0.5, 0, 0.75, 0)"),
        ...cols.map((c, i) => play(c, [{ transform: "translateY(0)" }, { transform: "translateY(101%)" }], 550, 150 + i * 40, "cubic-bezier(0.87, 0, 0.13, 1)")),
      ];
      await all(exit);
      r.style.visibility = "hidden";
      [...cols, ...lights, l].forEach((el) => el.getAnimations().forEach((x) => x.cancel()));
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
      <div className="absolute inset-0 flex">
        {Array.from({ length: COLUMNS }, (_, i) => (
          <div
            key={i}
            className={`lo-col relative -mr-px h-full flex-1 will-change-transform ${i % 2 ? "bg-rc-deep" : "bg-rc-night"}`}
          >
            {/* the gantry beam each pod hangs from */}
            <span className="absolute inset-x-0 top-[30%] h-1.5 bg-black/25" />
            {/* light pod: an unlit lamp above a red one */}
            <span className="absolute left-1/2 top-[30%] flex -translate-x-1/2 flex-col items-center gap-[clamp(6px,1.2vw,12px)] rounded-full bg-black/45 p-[clamp(6px,1vw,10px)] ring-1 ring-white/5">
              <span className="block size-[clamp(20px,4.2vw,46px)] rounded-full bg-white/[0.06]" />
              <span className="relative block size-[clamp(20px,4.2vw,46px)] rounded-full bg-white/[0.06]">
                <span className="lo-light absolute inset-0 rounded-full bg-[var(--rc-case-ri360)] shadow-[0_0_24px_6px_rgba(211,40,44,0.55)]" />
              </span>
            </span>
          </div>
        ))}
      </div>
      <div className="absolute inset-x-0 top-[58%] flex justify-center overflow-clip px-6">
        <p ref={label} className="font-heading text-[clamp(2rem,6vw,4.5rem)] font-semibold tracking-[-0.04em] text-rc-paper" />
      </div>
    </div>
  );
}
