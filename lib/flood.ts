import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { setCurtainActive } from "@/lib/horizon";

/**
 * Colour flood: a circle in the project's colour grows from the click point
 * until it fills the screen, the route changes underneath, and the flood
 * fades away to reveal the case page hero, which is the same colour, so it
 * reads as one continuous surface.
 *
 * Links that use it carry `data-flood`, so the horizon curtain leaves them
 * alone. While it runs, `curtainActive()` is true so the page-enter fade
 * stands aside.
 */
export function flood(color: string, x: number, y: number, navigate: () => void) {
  if (prefersReducedMotion()) {
    navigate();
    return;
  }
  const from = location.pathname;
  const el = document.createElement("div");
  el.className = "rc-flood";
  el.setAttribute("aria-hidden", "true");
  el.style.background = color;
  el.style.clipPath = `circle(0px at ${x}px ${y}px)`;
  document.body.appendChild(el);
  setCurtainActive(true);

  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40;
  gsap.to(el, {
    clipPath: `circle(${radius}px at ${x}px ${y}px)`,
    duration: 0.75,
    ease: "power3.inOut",
    onComplete: () => {
      navigate();
      const started = performance.now();
      const wait = () => {
        // Route changed (or give up after 4s): reveal the new page.
        if (location.pathname !== from || performance.now() - started > 4000) {
          window.scrollTo(0, 0);
          requestAnimationFrame(() =>
            gsap.to(el, {
              opacity: 0,
              duration: 0.5,
              delay: 0.1,
              ease: "power2.out",
              onComplete: () => {
                el.remove();
                setCurtainActive(false);
              },
            })
          );
          return;
        }
        requestAnimationFrame(wait);
      };
      wait();
    },
  });
}
