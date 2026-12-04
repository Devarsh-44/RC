/**
 * Shared-element morph between pages, without React <ViewTransition>.
 *
 * Why: with `cacheComponents`, Next.js keeps visited (and prefetched) pages
 * alive inside React <Activity> and only hides/shows them, so nothing mounts
 * or unmounts on navigation and <ViewTransition> never fires.
 *
 * How: when a project thumbnail is clicked we remember its on-screen rect.
 * When the destination page is shown, its <MorphTarget> starts at that rect
 * and FLIPs into place. Module state survives client navigations.
 */

type Pending = { slug: string; rect: DOMRect; at: number };

let pending: Pending | null = null;
const MAX_AGE_MS = 2500;

export function rememberMorph(slug: string, el: Element | null) {
  if (!el) return;
  pending = { slug, rect: el.getBoundingClientRect(), at: performance.now() };
}

/**
 * Returns the pending morph for `slug`, if it is fresh. It is NOT cleared here:
 * React Strict Mode (dev) runs layout effects twice, and the second run must
 * still find it. Call `finishMorph` when the animation completes.
 */
export function takeMorph(slug: string): DOMRect | null {
  if (!pending || pending.slug !== slug || performance.now() - pending.at > MAX_AGE_MS) return null;
  return pending.rect;
}

export function finishMorph() {
  pending = null;
}

/** True while a morph is waiting to be played (page-enter fades stand aside). */
export function morphPending(): boolean {
  return !!pending && performance.now() - pending.at <= MAX_AGE_MS;
}
