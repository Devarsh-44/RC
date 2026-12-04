"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react";
import { CASE_STUDIES } from "@/lib/studio-data";
import { StudyArt, STUDY_GROUND } from "@/components/studio/study-art";
import { gsap, Observer, prefersReducedMotion } from "@/lib/gsap";
import { rememberMorph } from "@/lib/route-morph";

const N = CASE_STUDIES.length;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Focus mask slider for /work (after the "Mask Slider" reference).
 *
 * One float, `p`, is the project in the centre (0 .. N-1). The cursor drives
 * it: its x position across the section maps onto the projects, with a
 * magnetic pull towards whole cards, and `p` eases after it. Touch drags,
 * arrow keys, focus and the tick scrubber set it too.
 *
 * Every frame each card is placed by its distance from the centre, d = i - p:
 *  - the centre card is full size and fully open;
 *  - side cards shrink, dim, and their clip mask narrows to a window;
 *  - the art inside drifts against the motion (parallax through the window);
 *  - mask edges bow outward with speed, then settle flat.
 * Only transforms, opacity and clip-path change. Without JS the cards are a
 * plain horizontally scrollable row.
 */

/** Rounded-rect clip path inset by (ix, iy), edges bowed out by `bow` px. */
function maskPath(w: number, h: number, ix: number, iy: number, r: number, bow: number) {
  const x0 = ix, y0 = iy, x1 = w - ix, y1 = h - iy;
  const c = 2 * bow; // quadratic control offset (edge midpoint moves `bow`)
  const f = (n: number) => n.toFixed(1);
  return (
    `path('M ${f(x0 + r)} ${f(y0)} ` +
    `Q ${f(w / 2)} ${f(y0 - c)} ${f(x1 - r)} ${f(y0)} ` +
    `Q ${f(x1)} ${f(y0)} ${f(x1)} ${f(y0 + r)} ` +
    `Q ${f(x1 + c)} ${f(h / 2)} ${f(x1)} ${f(y1 - r)} ` +
    `Q ${f(x1)} ${f(y1)} ${f(x1 - r)} ${f(y1)} ` +
    `Q ${f(w / 2)} ${f(y1 + c)} ${f(x0 + r)} ${f(y1)} ` +
    `Q ${f(x0)} ${f(y1)} ${f(x0)} ${f(y1 - r)} ` +
    `Q ${f(x0 - c)} ${f(h / 2)} ${f(x0)} ${f(y0 + r)} ` +
    `Q ${f(x0)} ${f(y0)} ${f(x0 + r)} ${f(y0)} Z')`
  );
}

/** Pull a continuous position towards whole numbers (cards hold, then flick). */
function magnet(t: number) {
  const k = Math.round(t);
  const f = t - k; // -0.5 .. 0.5
  return k + Math.sign(f) * 0.5 * Math.abs(2 * f) ** 2.4;
}

export function BulgeSlider() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const setTargetRef = useRef<(i: number) => void>(() => {});
  const dragged = useRef(0);
  const [active, setActive] = useState(0);
  const caption = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rootEl = root.current;
    const stageEl = stage.current;
    if (!rootEl || !stageEl) return;
    const cards = Array.from(stageEl.querySelectorAll<HTMLElement>("[data-card]"));
    const arts = cards.map((c) => c.querySelector<HTMLElement>("[data-art]")!);
    const shades = cards.map((c) => c.querySelector<HTMLElement>("[data-shade]")!);
    const thumb = rootEl.querySelector<HTMLElement>("[data-thumb]");
    const reduce = prefersReducedMotion();
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    rootEl.classList.add("is-live");

    const s = { p: 0, target: 0, lockUntil: 0 };
    let W = 0, H = 0, step = 0, stageW = 0;
    const measure = () => {
      stageW = stageEl.clientWidth;
      const narrow = stageW < 640;
      W = Math.round(narrow ? stageW * 0.72 : Math.min(920, Math.max(320, stageW * 0.54)));
      H = Math.round((W * 10) / 16);
      step = W * (narrow ? 0.8 : 0.9); // tighter on phones so neighbours peek in
      rootEl.style.setProperty("--fs-w", `${W}px`);
      rootEl.style.setProperty("--fs-h", `${H}px`);
    };
    measure();

    // --- cursor follower ("Open" pill over the focused card) ---
    const cx = cursor.current ? gsap.quickTo(cursor.current, "x", { duration: 0.35, ease: "power3.out" }) : null;
    const cy = cursor.current ? gsap.quickTo(cursor.current, "y", { duration: 0.35, ease: "power3.out" }) : null;
    let pointer: { x: number; y: number } | null = null;
    let cursorOn = false;
    const showCursor = (on: boolean) => {
      if (on === cursorOn || !cursor.current) return;
      cursorOn = on;
      gsap.to(cursor.current, { scale: on ? 1 : 0, opacity: on ? 1 : 0, duration: 0.3, ease: on ? "back.out(2)" : "power2.out" });
    };

    // --- render loop ---
    let last = performance.now();
    let lastP = 0;
    let bow = 0;
    let shown = -1;
    const render = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      s.p = reduce ? s.target : s.p + (s.target - s.p) * (1 - Math.exp(-dt * 7));
      if (Math.abs(s.target - s.p) < 0.0005) s.p = s.target;
      const v = dt > 0 ? (s.p - lastP) / dt : 0; // cards per second
      lastP = s.p;
      bow += ((reduce ? 0 : Math.min(1, Math.abs(v) / 2.5)) - bow) * 0.2;

      const mid = stageW / 2;
      cards.forEach((card, i) => {
        const d = i - s.p;
        const a = Math.min(1, Math.abs(d));
        const scale = 1 - 0.3 * a;
        // first neighbour sits one `step` out; further cards pack tighter (they are scaled down)
        const x = mid - W / 2 + Math.sign(d) * (step * a + Math.max(0, Math.abs(d) - 1) * W * 0.75);
        card.style.transform = `translate3d(${x.toFixed(1)}px,0,0) scale(${scale.toFixed(4)})`;
        card.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
        const ix = W * (0.025 + 0.11 * a);
        const iy = H * (0.04 + 0.05 * a);
        const r = Math.min(W, H) * (0.05 + 0.05 * a);
        card.style.clipPath = maskPath(W, H, ix, iy, r, Math.min(W, H) * 0.035 * bow);
        arts[i].style.transform = `translate3d(${(-d * W * 0.05).toFixed(1)}px,0,0) scale(${(1.04 + 0.14 * a).toFixed(3)})`;
        shades[i].style.opacity = (0.62 * a).toFixed(3);
      });
      if (thumb) thumb.style.transform = `translateX(${((s.p / (N - 1)) * 100).toFixed(2)}%)`;

      const idx = Math.max(0, Math.min(N - 1, Math.round(s.p)));
      if (idx !== shown) {
        shown = idx;
        setActive(idx);
      }

      if (pointer && fine) {
        const r = stageEl.getBoundingClientRect();
        const lx = pointer.x - r.left;
        const ly = pointer.y - r.top;
        cx?.(lx);
        cy?.(ly);
        const onFocus = Math.abs(lx - mid) < W * 0.47 && Math.abs(ly - r.height / 2) < H * 0.46 && Math.abs(s.p - idx) < 0.2;
        showCursor(onFocus);
      }
    };
    gsap.ticker.add(render);

    const setTarget = (i: number, lockMs = 900) => {
      s.target = Math.max(0, Math.min(N - 1, i));
      s.lockUntil = performance.now() + lockMs;
    };
    setTargetRef.current = (i) => setTarget(i);

    // --- cursor scrubbing (mouse / trackpad) ---
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer = { x: e.clientX, y: e.clientY };
      if (performance.now() < s.lockUntil) return;
      const r = rootEl.getBoundingClientRect();
      const margin = r.width * 0.12; // dead zones at both edges
      const t = gsap.utils.clamp(0, 1, (e.clientX - r.left - margin) / (r.width - margin * 2));
      s.target = magnet(t * (N - 1));
    };
    const onLeave = () => {
      pointer = null;
      showCursor(false);
      s.target = Math.round(s.target);
    };
    if (fine) {
      rootEl.addEventListener("pointermove", onMove);
      rootEl.addEventListener("pointerleave", onLeave);
    }

    // --- touch: drag to scrub, release snaps ---
    let startTarget = 0;
    const obs = fine
      ? null
      : Observer.create({
          target: stageEl,
          type: "touch",
          dragMinimum: 6,
          lockAxis: true,
          onPress: () => {
            startTarget = s.target;
          },
          onDrag: (self) => {
            if (self.axis !== "x") return;
            dragged.current = performance.now();
            s.target = gsap.utils.clamp(-0.3, N - 0.7, startTarget - (self.x! - self.startX!) / step);
          },
          onDragEnd: (self) => {
            const flick = Math.abs(self.velocityX) > 400 ? -Math.sign(self.velocityX) * 0.5 : 0;
            setTarget(Math.round(s.target + flick), 0);
          },
        });

    // --- keyboard: arrows while the slider is on screen ---
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      const r = rootEl.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      if (e.key === "ArrowRight") setTarget(Math.round(s.target) + 1);
      if (e.key === "ArrowLeft") setTarget(Math.round(s.target) - 1);
    };
    window.addEventListener("keydown", onKey);

    const ro = new ResizeObserver(measure);
    ro.observe(stageEl);

    return () => {
      gsap.ticker.remove(render);
      rootEl.removeEventListener("pointermove", onMove);
      rootEl.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("keydown", onKey);
      obs?.kill();
      ro.disconnect();
      rootEl.classList.remove("is-live");
      cards.forEach((c, i) => {
        c.style.cssText = "";
        arts[i].style.transform = "";
        shades[i].style.opacity = "";
      });
    };
  }, []);

  // Caption: the new title rises in whenever the focused project changes.
  useEffect(() => {
    if (!caption.current || prefersReducedMotion()) return;
    const tw = gsap.fromTo(
      caption.current.querySelectorAll(".fs-rise"),
      { yPercent: 105 },
      { yPercent: 0, duration: 0.7, ease: "expo.out", stagger: 0.05 }
    );
    return () => {
      tw.kill();
    };
  }, [active]);

  const study = CASE_STUDIES[active];

  return (
    <section ref={root} aria-roledescription="carousel" aria-label="Case studies" className="rc-focus relative">
      <div ref={stage} className="rc-focus-stage relative">
        <ul className="rc-focus-track flex gap-4 px-4 sm:px-6 lg:px-8">
          {CASE_STUDIES.map((s, i) => (
            <li
              key={s.slug}
              data-card
              aria-label={`${s.shortTitle}, project ${i + 1} of ${N}`}
              className="rc-focus-card shrink-0"
            >
              <Link
                href={`/work/${s.slug}`}
                draggable={false}
                onFocus={() => setTargetRef.current(i)}
                onClick={(e) => {
                  // A drag, or a click on a side card, brings it to focus instead.
                  if (performance.now() - dragged.current < 400 || i !== active) {
                    e.preventDefault();
                    setTargetRef.current(i);
                    return;
                  }
                  rememberMorph(s.slug, e.currentTarget.querySelector("[data-morph-src]"));
                }}
                className="block h-full focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-rc-blue"
              >
                <div
                  data-morph-src
                  className="relative h-full w-full select-none overflow-clip"
                  style={{ backgroundColor: STUDY_GROUND[s.slug] }}
                >
                  <div data-art className="@container absolute inset-0 will-change-transform">
                    <StudyArt study={s} />
                  </div>
                  <div data-shade aria-hidden="true" className="pointer-events-none absolute inset-0 bg-rc-night opacity-0" />
                </div>
              </Link>
            </li>
          ))}
        </ul>

        {/* Cursor pill over the focused card (fine pointers only) */}
        <div
          ref={cursor}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-[200] -ml-11 -mt-11 hidden h-22 w-22 scale-0 items-center justify-center rounded-full bg-rc-night/90 text-sm font-medium text-rc-almond opacity-0 shadow-rc-preview ring-1 ring-rc-almond/40 backdrop-blur-sm [@media(hover:hover)]:flex"
        >
          Open
          <ArrowUpRight className="ml-0.5 h-3.5 w-3.5" weight="bold" />
        </div>
      </div>

      {/* Caption + scrubber */}
      <div className="mx-auto mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-end gap-6 sm:grid-cols-[1fr_auto]">
          <div ref={caption} aria-live="polite">
            <div className="overflow-clip">
              <p className="fs-rise font-heading text-[clamp(1.75rem,3.4vw,3rem)] font-semibold leading-[1.05] tracking-[-0.04em] text-rc-paper">
                {study.shortTitle}
              </p>
            </div>
            <div className="mt-2 overflow-clip">
              <p className="fs-rise text-sm text-rc-foil">
                {study.tags.join(" / ")}, {study.year}
              </p>
            </div>
          </div>
          <Link
            href={`/work/${study.slug}`}
            className="group rc-pressable inline-flex w-fit items-center gap-2 rounded-full bg-rc-almond py-1.5 pl-4 pr-1.5 text-sm font-medium text-rc-night hover:bg-rc-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue"
          >
            Open case study
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rc-night/10 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
              <ArrowUpRight className="h-4 w-4" weight="bold" />
            </span>
          </Link>
        </div>

        <div className="mt-8 flex items-center gap-5">
          <span className="text-sm tabular-nums text-rc-blue-300">{pad(active + 1)}</span>
          <div className="relative h-8 flex-1">
            <div aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-rc-almond/15" />
            <div aria-hidden="true" className="absolute inset-y-0 left-0 right-0">
              <div data-thumb className="rc-focus-thumb absolute inset-y-0 left-0 w-full">
                <span className="absolute left-0 top-1/2 h-3 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-[2px] bg-rc-foil" />
              </div>
            </div>
            <ul className="absolute inset-0 flex justify-between">
              {CASE_STUDIES.map((s, i) => (
                <li key={s.slug} className="relative flex w-0 justify-center">
                  <button
                    type="button"
                    onClick={() => setTargetRef.current(i)}
                    aria-label={`Show ${s.shortTitle}`}
                    aria-current={i === active}
                    className="group absolute top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-rc-blue"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-rc-almond/30 transition-colors duration-200 group-hover:bg-rc-almond" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <span className="text-sm tabular-nums text-rc-blue-300">{pad(N)}</span>
        </div>
        <p className="mt-3 hidden text-sm text-rc-blue-300/70 [@media(hover:hover)]:block">Move across the row to browse. Click the one in focus to open it.</p>
      </div>
    </section>
  );
}
