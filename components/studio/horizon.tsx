"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { prefersReducedMotion } from "@/lib/gsap";
import { setCurtainActive } from "@/lib/horizon";

/**
 * "Sketch to live" page transition: the studio's promise, from first sketch
 * to live product, played in a second, on the real page.
 *
 *  1. A slate sheet with the layout grid slides up over the page, and the
 *     route changes behind it.
 *  2. Once the new page has laid out, its own visible parts are traced on the
 *     sheet in thin almond lines, exactly where they sit: the nav pill, each
 *     heading and line of copy, buttons, cards and pictures, with their real
 *     corner radii. The corner tag reads "sketch".
 *  3. Live: the tag flips, and the sheet dissolves, so the outlines melt into
 *     the finished page underneath them.
 *
 * The browser's Back and Forward buttons skip it (they are not clicks).
 * The sheet and outlines animate with the Web Animations API. Page enter
 * animations wait for the curtain (afterTransition), so the trace measures
 * each part in its final place. Project thumbnails ([data-morph-src]) and
 * colour-flood links ([data-flood]) keep their own transitions. A link to the
 * page you're on scrolls to the top. Mounted once in the root layout.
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
  return "Mantissa";
}

type Shape = { kind: "box" | "head" | "line"; x: number; y: number; w: number; h: number; r?: string; rot?: number };

const TEXT = "h1,h2,h3,h4,p,blockquote,dt,dd";
const BOXY = "img,picture,video,canvas";

/** Nearest ancestor (up to `stop`) that clips its content, like a SplitText line mask. */
function clipBox(node: Element, stop: Element): DOMRect | null {
  for (let el: Element | null = node; el; el = el.parentElement) {
    const cs = getComputedStyle(el);
    if (cs.overflowX !== "visible" || cs.overflowY !== "visible" || cs.clipPath !== "none") return el.getBoundingClientRect();
    if (el === stop) break;
  }
  return null;
}

/**
 * Line boxes of an element's text, merged per line. Text inside a line mask
 * (a clipping wrapper about one line tall) is traced as the mask itself, so a
 * heading that is about to rise into place is drawn where it will land.
 */
function textLines(el: Element): DOMRect[] {
  const rects: DOMRect[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent?.trim() || !n.parentElement || n.parentElement.closest(".sr-only")) continue;
    range.selectNodeContents(n);
    const own = [...range.getClientRects()].filter((r) => r.width > 3 && r.height > 3);
    if (!own.length) continue;
    const clip = clipBox(n.parentElement, el);
    if (clip && clip.height > 3 && clip.height < own[0].height * 2.2) {
      // A line mask: its height is the line, but its width can be the whole column,
      // so take the width from the words themselves.
      const l = Math.max(clip.left, Math.min(...own.map((r) => r.left)));
      const rt = Math.min(clip.right, Math.max(...own.map((r) => r.right)));
      rects.push(rt - l > 3 ? new DOMRect(l, clip.top, rt - l, clip.height) : clip);
    }
    else if (clip) rects.push(...own.filter((r) => r.bottom > clip.top && r.top < clip.bottom && r.right > clip.left && r.left < clip.right));
    else rects.push(...own);
  }
  rects.sort((a, b) => a.top - b.top || a.left - b.left);
  const lines: DOMRect[] = [];
  for (const r of rects) {
    const last = lines[lines.length - 1];
    if (last && r.top < last.top + last.height * 0.5) {
      const left = Math.min(last.left, r.left);
      const right = Math.max(last.right, r.right);
      const top = Math.min(last.top, r.top);
      const bottom = Math.max(last.bottom, r.bottom);
      lines[lines.length - 1] = new DOMRect(left, top, right - left, bottom - top);
    } else lines.push(new DOMRect(r.left, r.top, r.width, r.height));
  }
  return lines;
}

/** The element's own tilt in degrees, from the `rotate` property and its transform. */
function ownAngle(cs: CSSStyleDeclaration): number {
  let a = 0;
  const rot = cs.rotate;
  if (rot && rot !== "none") {
    const m = rot.match(/(-?[\d.]+)deg\s*$/);
    if (m) a += parseFloat(m[1]);
  }
  const t = cs.transform;
  if (t && t !== "none") {
    const m = t.match(/^matrix\(([^)]+)\)$/);
    if (m) {
      const [ma, mb] = m[1].split(",").map(Number);
      a += (Math.atan2(mb, ma) * 180) / Math.PI;
    } else if (t.startsWith("matrix3d")) return 360; // 3D: too far from flat to trace
  }
  return Math.abs(a) < 0.3 ? 0 : a;
}

/** True when an ancestor is tilted: the element is drawn as part of that tilted shape, not on its own. */
let tiltCache = new WeakMap<Element, boolean>();
function tilted(el: Element | null): boolean {
  const p = el?.parentElement;
  if (!p || p.tagName === "MAIN" || p === document.body) return false;
  const known = tiltCache.get(p);
  if (known !== undefined) return known;
  const v = ownAngle(getComputedStyle(p)) !== 0 || tilted(p);
  tiltCache.set(p, v);
  return v;
}

/**
 * How far the page's own entrance animations have nudged an element right now.
 * GSAP moves things with `transform`; Tailwind places things with `translate`,
 * so only the transform part is taken off, and the sketch lands where the
 * element will settle rather than where it is mid-entrance.
 */
let driftCache = new WeakMap<Element, [number, number]>();
function drift(el: Element | null): [number, number] {
  if (!el || el.tagName === "MAIN" || el === document.body) return [0, 0];
  const known = driftCache.get(el);
  if (known) return known;
  const [px, py] = drift(el.parentElement);
  let dx = 0;
  let dy = 0;
  const m = getComputedStyle(el).transform.match(/^matrix\(([^)]+)\)$/);
  if (m) {
    const v = m[1].split(",").map(Number);
    dx = v[4] || 0;
    dy = v[5] || 0;
  }
  const out: [number, number] = [px + dx, py + dy];
  driftCache.set(el, out);
  return out;
}
const settle = (r: DOMRect, d: [number, number]) => new DOMRect(r.left - d[0], r.top - d[1], r.width, r.height);

function paints(cs: CSSStyleDeclaration) {
  const bg = cs.backgroundColor;
  const hasBg = bg && bg !== "transparent" && !/rgba?\([^)]*,\s*0\)$/.test(bg) && !bg.endsWith(" / 0)");
  return hasBg || cs.backgroundImage !== "none" || parseFloat(cs.borderTopWidth) > 0 || cs.boxShadow !== "none";
}

/** Trace what the visitor will see when the sheet lifts. */
function tracePage(skip: Element): Shape[] {
  tiltCache = new WeakMap();
  driftCache = new WeakMap();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const shapes: Shape[] = [];
  const boxes: DOMRect[] = [];
  const onScreen = (r: DOMRect) => r.width >= 6 && r.height >= 6 && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
  const els = document.querySelectorAll(`header nav, header nav a, header nav button, header nav img, main *`);
  for (const el of els) {
    if (shapes.length > 90) break;
    if (skip.contains(el) || el.closest(".sr-only,[hidden]")) continue;
    const d = drift(el);
    const r = settle(el.getBoundingClientRect(), d);
    // A heading whose lines are positioned out of its own box (absolute spans) can
    // measure 0 tall, so text is judged by its lines, not by the element's box.
    const isText = el.matches(TEXT);
    const rule = r.height > 0 && r.height <= 3 && (r.width > 0 || ((el as HTMLElement).offsetWidth || 0) > 0);
    if (!isText && !rule && !onScreen(r)) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "contents" || tilted(el)) continue;

    // A tilted card or ribbon: one outline at its own angle, with nothing traced inside it.
    const isMedia0 = el.matches(BOXY);
    const angle = ownAngle(cs);
    if (angle !== 0) {
      const he = el as HTMLElement;
      const flatEnough = Math.abs(angle) <= 20 && he.offsetWidth * he.offsetHeight < vw * vh * 0.7;
      if (flatEnough && (isMedia0 || paints(cs)) && he.offsetWidth > 20 && he.offsetHeight > 6 && onScreen(r)) {
        const w = he.offsetWidth;
        const h = he.offsetHeight;
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        shapes.push({ kind: "box", x: cx - w / 2, y: cy - h / 2, w, h, r: cs.borderRadius, rot: angle });
      }
      continue;
    }

    // Cards, pills and pictures: an outline with the element's own corners.
    const isMedia = el.matches(BOXY) || (el.tagName === "svg" && r.width > 40 && r.height > 40 && !el.closest("a,button"));
    if (onScreen(r) && (isMedia || paints(cs)) && r.width * r.height < vw * vh * 0.7) {
      const dup = boxes.some((b) => Math.abs(b.left - r.left) < 3 && Math.abs(b.top - r.top) < 3 && Math.abs(b.width - r.width) < 3 && Math.abs(b.height - r.height) < 3);
      if (!dup) {
        boxes.push(r);
        shapes.push({ kind: "box", x: r.left, y: r.top, w: r.width, h: r.height, r: cs.borderRadius });
      }
    }

    // Hairlines and dividers: a painted strip only a pixel or two tall.
    if (rule && r.top >= 0 && r.top < vh && paints(cs) && !el.closest("a,button")) {
      // A rule that draws itself in (scaleX) is measured at its full width.
      const w = Math.max(r.width, (el as HTMLElement).offsetWidth || 0);
      if (w > 40 && r.left < vw && r.left + w > 0) shapes.push({ kind: "line", x: r.left, y: r.top, w, h: 1 });
    }

    // Text: one stroke per line, headings as hollow bars, copy as rules.
    const inText = el.parentElement?.closest(TEXT);
    const leaf = el.matches("a,button,summary,li,span,label") && el.childElementCount === 0 && !!el.textContent?.trim();
    if (!inText && (isText || leaf)) {
      const head = /^H[1-3]$/.test(el.tagName) || parseFloat(cs.fontSize) >= 28;
      for (const raw of textLines(el)) {
        const line = settle(raw, d);
        if (!onScreen(line)) continue;
        if (head) {
          const h = line.height * 0.62;
          shapes.push({ kind: "head", x: line.left, y: line.top + (line.height - h) / 2, w: line.width, h });
        } else shapes.push({ kind: "line", x: line.left, y: line.top + line.height * 0.72, w: line.width, h: 1 });
      }
    }
  }
  return shapes.sort((a, b) => a.y - b.y || a.x - b.x);
}

export function Horizon() {
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const tagName = useRef<HTMLSpanElement>(null);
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

    const play = (el: Element, keyframes: Keyframe[], ms: number, delay = 0, easing = "cubic-bezier(0.16, 1, 0.3, 1)") =>
      el.animate(keyframes, { duration: ms, delay, easing, fill: "both" }); // "both": hold the first frame during the delay
    const all = (anims: Animation[]) => Promise.all(anims.map((x) => x.finished.catch(() => undefined)));
    const frame = () => new Promise((res) => requestAnimationFrame(() => res(undefined)));
    let pending: string | null = null; // a click made while a transition runs

    const draw = (shapes: Shape[]) => {
      const host = layer.current!;
      host.replaceChildren();
      return shapes.map((sh) => {
        const d = document.createElement("span");
        d.className = `sk-${sh.kind}`;
        Object.assign(d.style, { left: `${sh.x}px`, top: `${sh.y}px`, width: `${sh.w}px`, height: `${sh.h}px` });
        if (sh.r) d.style.borderRadius = sh.r;
        if (sh.rot) d.style.rotate = `${sh.rot}deg`;
        host.appendChild(d);
        return d;
      });
    };

    const go = async (href: string) => {
      const url = new URL(href, location.href);
      busy.current = true;
      setCurtainActive(true);

      const r = root.current!;
      const sheet = r.querySelector<HTMLElement>(".sk-sheet")!;
      const tag = r.querySelector<HTMLElement>(".sk-tag")!;
      const tagSketch = r.querySelector<HTMLElement>(".sk-tag-sketch")!;
      const tagLive = r.querySelector<HTMLElement>(".sk-tag-live")!;
      tagName.current!.textContent = labelFor(url.pathname);
      layer.current!.replaceChildren();
      r.style.visibility = "visible";
      const ease = "cubic-bezier(0.16, 1, 0.3, 1)";

      // 1. The sheet slides up; the route changes behind it.
      const cover = [
        play(sheet, [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }], 520, 0, "cubic-bezier(0.76, 0, 0.24, 1)"),
        play(tag, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }], 300, 300, ease),
      ];
      window.setTimeout(() => router.push(url.pathname + url.search + url.hash), 120);
      await Promise.all([all(cover), waitForPath(url.pathname)]);
      // let the new page lay out (and settle a #hash scroll) before measuring
      await frame();
      await frame();
      await frame();

      // 2. Trace the real page: every visible part, where it actually sits.
      const nodes = draw(tracePage(r));
      const step = Math.min(22, 520 / Math.max(nodes.length, 1));
      const sketch = nodes.map((n, i) =>
        n.classList.contains("sk-line")
          ? play(n, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], 420, i * step, ease)
          : play(n, [{ clipPath: "inset(0 100% 100% 0)" }, { clipPath: "inset(0 0% 0% 0)" }], 460, i * step, ease),
      );
      await all(sketch);
      await new Promise((res) => setTimeout(res, 140));

      // 3. Live: the tag flips and the sheet dissolves into the finished page.
      await all([
        play(tagSketch, [{ opacity: 1 }, { opacity: 0 }], 140, 0, "linear"),
        play(tagLive, [{ opacity: 0 }, { opacity: 1 }], 180, 80, "linear"),
        play(sheet, [{ opacity: 1 }, { opacity: 0 }], 520, 60, "cubic-bezier(0.4, 0, 0.2, 1)"),
        play(layer.current!, [{ opacity: 1 }, { opacity: 0 }], 420, 260, "linear"),
        play(tag, [{ opacity: 1 }, { opacity: 0 }], 300, 420, "linear"),
      ]);
      r.style.visibility = "hidden";
      layer.current!.replaceChildren();
      [sheet, tag, tagSketch, tagLive, layer.current!].forEach((el) => el.getAnimations().forEach((x) => x.cancel()));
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
      <div className="sk-sheet rc-grid-dark absolute inset-0 bg-rc-night will-change-transform" />
      {/* the traced outlines of the next page, drawn in viewport coordinates */}
      <div ref={layer} className="sk-layer absolute inset-0" />
      {/* sketch / live tag with the page name */}
      <span className="sk-tag absolute bottom-5 left-5 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.18em] opacity-0">
        <span className="relative inline-block w-[3.25rem]">
          <span className="sk-tag-sketch text-rc-almond/70">sketch</span>
          <span className="sk-tag-live absolute left-0 text-rc-foil opacity-0">live</span>
        </span>
        <span className="h-px w-6 bg-rc-almond/40" />
        <span ref={tagName} className="text-rc-almond/70" />
      </span>
    </div>
  );
}
