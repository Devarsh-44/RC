/**
 * Shared state for the horizon curtain (components/studio/horizon.tsx).
 *
 *  - `curtainActive()`: true while the curtain covers or is lifting off the
 *    page, so per-page enter animations can stand aside.
 *  - `onReveal(cb)`: run `cb` once the page is revealed. There is no intro
 *    curtain any more (the hero reel is the opening), so the page counts as
 *    revealed from the start; kept so callers can wait on a future intro.
 */

let active = false; // the curtain only appears during navigation
let revealed = true;
const listeners = new Set<() => void>();

export function curtainActive() {
  return active;
}

export function setCurtainActive(value: boolean) {
  active = value;
}

export function markRevealed() {
  if (revealed) return;
  revealed = true;
  listeners.forEach((cb) => cb());
  listeners.clear();
}

export function onReveal(cb: () => void): () => void {
  if (revealed) {
    cb();
    return () => {};
  }
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/**
 * Run `tasks` after any page transition (curtain or colour flood) has
 * finished, one task per idle moment, so heavy animation setup (ScrollTrigger
 * measuring, SplitText) never lands on a frame the visitor is watching.
 * Returns a cancel function; tasks already run are not undone (callers clean
 * up their own GSAP contexts).
 */
export function afterTransition(tasks: (() => void)[]): () => void {
  let cancelled = false;
  let raf = 0;
  let idle = 0;
  // Safari has no requestIdleCallback: fall back to a short timeout.
  const hasIdle = typeof requestIdleCallback === "function";
  const ric = (cb: () => void): number => (hasIdle ? requestIdleCallback(cb, { timeout: 400 }) : window.setTimeout(cb, 50));
  const cic = (id: number) => (hasIdle ? cancelIdleCallback(id) : window.clearTimeout(id));

  const queue = [...tasks];
  const next = () => {
    if (cancelled || !queue.length) return;
    idle = ric(() => {
      if (cancelled) return;
      queue.shift()!();
      next();
    });
  };
  const wait = () => {
    if (cancelled) return;
    if (active) raf = requestAnimationFrame(wait);
    else next();
  };
  wait();
  return () => {
    cancelled = true;
    cancelAnimationFrame(raf);
    cic(idle);
  };
}
