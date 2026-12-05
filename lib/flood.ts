import { prefersReducedMotion } from "@/lib/gsap";
import { setCurtainActive } from "@/lib/horizon";

/**
 * Colour flood: a circle in the project's colour grows from the click point
 * until it fills the screen, the route changes underneath, and the flood
 * fades away to reveal the case page hero, which is the same colour, so it
 * reads as one continuous surface.
 *
 * Performance: the circle is a real element scaled with `transform` and
 * faded with `opacity`, both run through the Web Animations API. Those run on
 * the compositor, so the flood keeps moving smoothly even while the main
 * thread is busy building the case page. (The old version animated
 * `clip-path` from JavaScript: a full-screen repaint every frame, and it
 * froze whenever the new page was rendering.) The route change starts while
 * the circle is still growing, so the page builds behind it instead of after.
 *
 * Links that use it carry `data-flood`, so the page-transition curtain leaves
 * them alone. While it runs, `curtainActive()` is true so the page-enter fade
 * stands aside.
 */
const GROW_MS = 520;
const NAVIGATE_AT_MS = 240;
const FADE_MS = 420;

export function flood(color: string, x: number, y: number, navigate: () => void) {
  if (prefersReducedMotion()) {
    navigate();
    return;
  }
  const from = location.pathname;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 8;

  const el = document.createElement("div");
  el.className = "rc-flood";
  el.setAttribute("aria-hidden", "true");
  Object.assign(el.style, {
    left: `${x - radius}px`,
    top: `${y - radius}px`,
    width: `${radius * 2}px`,
    height: `${radius * 2}px`,
    background: color,
    transform: "scale(0)",
  });
  document.body.appendChild(el);
  setCurtainActive(true);

  const grow = el.animate([{ transform: "scale(0)" }, { transform: "scale(1)" }], {
    duration: GROW_MS,
    easing: "cubic-bezier(0.65, 0, 0.35, 1)",
    fill: "forwards",
  });

  // Start the route change mid-grow: the new page renders behind the circle.
  window.setTimeout(navigate, NAVIGATE_AT_MS);

  const routeChanged = new Promise<void>((resolve) => {
    const started = performance.now();
    const check = () => {
      if (location.pathname !== from || performance.now() - started > 4000) resolve();
      else requestAnimationFrame(check);
    };
    check();
  });

  Promise.all([grow.finished, routeChanged]).then(() => {
    window.scrollTo(0, 0);
    // Two frames so the case page has painted under the flood before it fades.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const fade = el.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: FADE_MS,
          easing: "cubic-bezier(0.33, 1, 0.68, 1)",
          fill: "forwards",
        });
        fade.finished.then(() => {
          el.remove();
          setCurtainActive(false);
        });
      })
    );
  });
}
