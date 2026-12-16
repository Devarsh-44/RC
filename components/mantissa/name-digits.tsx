"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The page's one fast moment (brand book: one fast moment per page, the rest
 * still). The mantissa digits of log 200 rise in once, in under 400 ms, the
 * first time the number is on screen. With reduced motion they are simply there.
 */
export function NameDigits() {
  const ref = useRef<HTMLParagraphElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <p
      ref={ref}
      aria-label="2.30103"
      data-on={on ? "true" : "false"}
      className="mn-digits font-display whitespace-nowrap text-[clamp(56px,5.2vw,88px)] leading-none tracking-[-0.02em] text-mn-pearl"
    >
      <span aria-hidden="true">2</span>
      {/* Neon, second and last on this screen (the first is the logo's point). */}
      <span aria-hidden="true" className="text-mn-neon">.</span>
      {["3", "0", "1", "0", "3"].map((d, i) => (
        <span key={i} aria-hidden="true" className="mn-d inline-block" style={{ transitionDelay: `${i * 30}ms` }}>
          {d}
        </span>
      ))}
    </p>
  );
}
