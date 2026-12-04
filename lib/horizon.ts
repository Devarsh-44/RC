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
