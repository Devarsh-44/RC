"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { setCurtainActive } from "@/lib/horizon";

/**
 * Horizon curtain: the site's intro and page transition, after the
 * "Horizon Gradient" reference, in RCintel colours.
 *
 * A huge dark ellipse (wider and taller than the screen) with depth in three
 * layers: a blue "atmosphere" glowing just inside its edge, a warm-white rim,
 * and behind it a lens-shaped gradient band (warm white, almond, foil, deep
 * foil, blue-gray halo) that is thickest mid-screen. Only the group's
 * transform animates; the band's blur is static, so it stays on the GPU.
 *
 *  - Cover: the ellipse rises from below; its top edge is a glowing dome.
 *  - Lift:  it carries on upward; its bottom edge is a glowing smile, and the
 *           page appears underneath.
 *
 * There is no load intro: the home hero reel is the opening, so the curtain
 * starts hidden and below the fold.
 * Navigation: internal link clicks are intercepted (capture phase), the
 * curtain covers with the destination's name, the route changes, it lifts.
 * Project thumbnails ([data-morph-src]) are left to the shared-element morph.
 * Mounted once in the root layout, so it survives every navigation (pages
 * themselves are kept alive in React <Activity> by cacheComponents).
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

/**
 * Vertical positions as yPercent of the ellipse's height (260vh). CSS centres
 * it for the first paint with `translate: -50% -50%`; GSAP absorbs that into
 * its own transform (xPercent/yPercent -50), so these values are absolute.
 */
const BELOW = 36; // dome (and its 24vh glow band) fully under the fold
const COVER = -50; // centred: covers the whole screen
const ABOVE = -136; // smile (and its glow band) fully past the top

export function Horizon() {
  const root = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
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

  // Park the curtain below the fold until a navigation needs it.
  useEffect(() => {
    if (sheet.current) gsap.set(sheet.current, { xPercent: -50, yPercent: BELOW });
  }, []);

  // Navigation: intercept internal link clicks.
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

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      if (a.querySelector("[data-morph-src]")) return; // project morph handles these
      if (a.hasAttribute("data-flood")) return; // project colour flood handles these
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return; // same page (hash links, etc.)
      if (busy.current || prefersReducedMotion()) return;

      e.preventDefault();
      busy.current = true;
      setCurtainActive(true);
      router.prefetch(url.pathname);

      const s = sheet.current!;
      const r = root.current!;
      if (label.current) label.current.textContent = labelFor(url.pathname);

      gsap.set(r, { visibility: "visible" });
      gsap
        .timeline()
        .fromTo(s, { xPercent: -50, yPercent: BELOW }, { yPercent: COVER, duration: 0.75, ease: "power3.inOut" })
        .fromTo(label.current, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, ease: "expo.out" }, "-=0.25")
        .add(async () => {
          router.push(url.pathname + url.search + url.hash);
          await waitForPath(url.pathname);
          // two frames so the new page has painted under the curtain
          await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
          gsap
            .timeline({
              onComplete: () => {
                setCurtainActive(false);
                gsap.set(r, { visibility: "hidden" });
                busy.current = false;
              },
            })
            .to(label.current, { opacity: 0, y: -18, duration: 0.3, ease: "power2.in" })
            .to(s, { yPercent: ABOVE, duration: 1, ease: "power3.inOut" }, "-=0.1");
        });
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return (
    <div ref={root} aria-hidden="true" className="rc-horizon pointer-events-none invisible fixed inset-0 z-[90] overflow-clip">
      <div ref={sheet} className="rc-horizon-sheet absolute left-1/2 top-1/2">
        <div className="rc-horizon-band" />
        <div className="rc-horizon-body" />
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <p
          ref={label}
          className="absolute font-heading text-[clamp(2rem,5vw,4rem)] font-semibold tracking-[-0.04em] text-rc-paper opacity-0"
        />
      </div>
    </div>
  );
}
