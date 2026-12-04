"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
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
 * Only transforms and opacity animate (no blur, no clip-path), so it holds
 * 60fps on phones. Project thumbnails ([data-morph-src]) and colour-flood
 * links ([data-flood]) keep their own transitions.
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

      const r = root.current!;
      const cols = r.querySelectorAll<HTMLElement>(".lo-col");
      const lights = r.querySelectorAll<HTMLElement>(".lo-light");
      const l = label.current!;
      l.textContent = labelFor(url.pathname);

      gsap.set(r, { visibility: "visible" });
      gsap.set(cols, { yPercent: -101 });
      gsap.set(lights, { opacity: 0, scale: 0.4 });
      gsap.set(l, { opacity: 0, yPercent: 60 });

      const step = 0.06; // tight cadence: the whole cover takes ~0.7s
      gsap
        .timeline()
        // 1. gantry drops in, left to right
        .to(cols, { yPercent: 0, duration: 0.45, ease: "expo.out", stagger: step })
        // 2. one light per column as it lands
        .to(lights, { opacity: 1, scale: 1, duration: 0.14, ease: "back.out(3)", stagger: step }, 0.14)
        .to(l, { opacity: 1, yPercent: 0, duration: 0.4, ease: "expo.out" }, 0.2)
        .add(async () => {
          router.push(url.pathname + url.search + url.hash);
          await waitForPath(url.pathname);
          // two frames so the new page has painted under the gantry
          await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));

          gsap
            .timeline({
              delay: 0.05,
              onComplete: () => {
                setCurtainActive(false);
                gsap.set(r, { visibility: "hidden" });
                busy.current = false;
              },
            })
            // 4. lights out, all at once, then the columns race away
            .to(lights, { opacity: 0, scale: 0.85, duration: 0.06, ease: "none" })
            .to(l, { opacity: 0, yPercent: -40, duration: 0.2, ease: "power2.in" }, 0.03)
            .to(cols, { yPercent: 101, duration: 0.55, ease: "expo.inOut", stagger: 0.04 }, 0.1);
        });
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
