"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { setCurtainActive } from "@/lib/horizon";

/**
 * Morph page transition (replaces the old horizon gradient curtain).
 *
 *  - Cover: the link you tapped becomes the transition. A night-slate panel
 *    starts as that link's exact shape (position, size, corner radius) and
 *    grows to fill the screen, with the destination's name in the middle.
 *  - The route changes under the panel.
 *  - Reveal: the panel shrinks into the floating nav pill, which has the same
 *    colour, so it reads as the page "docking" into the nav, then dissolves.
 *
 * Only `clip-path: inset(...)` and opacity animate: no blur, no filters, so it
 * holds up on phones. Project thumbnails ([data-morph-src]) and colour-flood
 * links ([data-flood]) are left to their own transitions.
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

type Box = { top: number; left: number; width: number; height: number; radius: number };

function inset(b: Box) {
  const r = Math.min(b.radius, b.height / 2, b.width / 2);
  const right = innerWidth - b.left - b.width;
  const bottom = innerHeight - b.top - b.height;
  return `inset(${b.top}px ${right}px ${bottom}px ${b.left}px round ${r}px)`;
}

function boxOf(el: Element | null, fallbackRadius = 16): Box | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight) return null;
  const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || fallbackRadius;
  return { top: r.top, left: r.left, width: r.width, height: r.height, radius };
}

/** A small pill in the middle of the screen, for links we can't measure. */
function centreBox(): Box {
  const w = Math.min(220, innerWidth * 0.5);
  return { top: innerHeight / 2 - 24, left: innerWidth / 2 - w / 2, width: w, height: 48, radius: 24 };
}

const FULL = (): Box => ({ top: 0, left: 0, width: innerWidth, height: innerHeight, radius: 0 });

export function Horizon() {
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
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

      const p = panel.current!;
      const r = root.current!;
      const l = label.current!;
      l.textContent = labelFor(url.pathname);

      const from = boxOf(a) ?? centreBox();
      gsap.set(r, { visibility: "visible" });
      gsap.set(p, { clipPath: inset(from), opacity: 1 });

      gsap
        .timeline()
        .to(p, { clipPath: inset(FULL()), duration: 0.7, ease: "expo.inOut" })
        .fromTo(l, { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, duration: 0.45, ease: "expo.out" }, "-=0.25")
        .add(async () => {
          router.push(url.pathname + url.search + url.hash);
          await waitForPath(url.pathname);
          // two frames so the new page has painted under the panel
          await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));

          const pill = boxOf(document.querySelector("header nav"), 999);
          const done = () => {
            setCurtainActive(false);
            gsap.set(r, { visibility: "hidden" });
            gsap.set(p, { clearProps: "clipPath,opacity" });
            busy.current = false;
          };
          const tl = gsap.timeline({ onComplete: done });
          tl.to(l, { opacity: 0, yPercent: -30, duration: 0.25, ease: "power2.in" });
          if (pill) {
            tl.to(p, { clipPath: inset(pill), duration: 0.75, ease: "expo.inOut" }, "-=0.05").to(p, { opacity: 0, duration: 0.25, ease: "power1.out" });
          } else {
            tl.to(p, { clipPath: inset({ ...FULL(), height: 0 }), duration: 0.7, ease: "expo.inOut" }, "-=0.05");
          }
        });
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none invisible fixed inset-0 z-[90]">
      <div ref={panel} className="absolute inset-0 flex items-center justify-center bg-rc-night will-change-[clip-path]">
        <p
          ref={label}
          className="font-heading text-[clamp(2rem,5vw,4rem)] font-semibold tracking-[-0.04em] text-rc-paper opacity-0"
        />
      </div>
    </div>
  );
}
