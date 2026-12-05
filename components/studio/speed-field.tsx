"use client";

import { useEffect, useRef } from "react";

/**
 * 2D-canvas "speed field": horizontal streaks drifting past like data on a
 * pit wall. Streaks near the pointer bend away from it (spring-smoothed), and
 * pointer speed briefly raises the field's velocity.
 *
 * Perf: 1x pixels, renders only while on screen and the tab is visible, and
 * streaks are drawn in batches (one path per colour, alpha step and width)
 * instead of one stroke each: ~24 draw calls a frame instead of ~150.
 * Reduced motion: a single still frame.
 */

const COLORS = [
  { stroke: "157, 180, 203", weight: 0.72 }, // blue-gray 300
  { stroke: "115, 147, 179", weight: 0.18 }, // blue-gray
  { stroke: "201, 184, 154", weight: 0.1 }, // champagne foil
];

interface Streak {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
  width: number;
  color: number;
  offset: number; // current vertical bend (smoothed)
}

export function SpeedField({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let streaks: Streak[] = [];
    let raf = 0;
    let running = false;
    let visible = true;
    const pointer = { x: -9999, y: -9999, vx: 0 };
    let boost = 0;

    const pickColor = () => {
      const r = Math.random();
      let acc = 0;
      for (let i = 0; i < COLORS.length; i++) {
        acc += COLORS[i].weight;
        if (r <= acc) return i;
      }
      return 0;
    };

    const makeStreak = (initial: boolean): Streak => {
      const depth = Math.random(); // 0 far, 1 near
      return {
        x: initial ? Math.random() * w : w + Math.random() * w * 0.3,
        y: Math.random() * h,
        len: 40 + depth * 220,
        speed: 0.6 + depth * 3.2,
        alpha: 0.08 + depth * 0.42,
        width: depth > 0.85 ? 1.6 : 1,
        color: pickColor(),
        offset: 0,
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      // 1x pixels everywhere: the streaks are soft, and a retina-sized canvas
      // redrawn and uploaded every frame was a real cost on laptops too.
      dpr = 1;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(110, Math.max(w < 768 ? 36 : 56, (w * h) / (w < 768 ? 14000 : 12000))));
      streaks = Array.from({ length: count }, () => makeStreak(true));
    };

    // Alpha is snapped to a few steps so streaks can share a path.
    const ALPHA_STEPS = 4;
    const alphaStep = (a: number) => Math.min(ALPHA_STEPS - 1, Math.floor(((a - 0.08) / 0.42) * ALPHA_STEPS));
    const bucketKey = (st: Streak) => (st.color * ALPHA_STEPS + alphaStep(st.alpha)) * 2 + (st.width > 1 ? 1 : 0);
    const BUCKETS = COLORS.length * ALPHA_STEPS * 2;
    const styles = Array.from({ length: BUCKETS }, (_, k) => {
      const wide = k % 2;
      const a = Math.floor(k / 2) % ALPHA_STEPS;
      const c = Math.floor(k / 2 / ALPHA_STEPS);
      return { stroke: `rgba(${COLORS[c].stroke}, ${(0.08 + ((a + 0.5) / ALPHA_STEPS) * 0.42).toFixed(3)})`, width: wide ? 1.6 : 1 };
    });
    const paths: Path2D[] = [];

    const draw = (step: boolean) => {
      ctx.clearRect(0, 0, w, h);
      boost *= 0.94;
      const radius = Math.min(220, w * 0.18);
      for (let k = 0; k < BUCKETS; k++) paths[k] = new Path2D();

      for (const s of streaks) {
        if (step) {
          s.x -= s.speed * (1 + boost);
          if (s.x + s.len < 0) Object.assign(s, makeStreak(false));
        }
        // Bend away from the pointer, smoothed so it feels like air, not a wall.
        const midX = s.x + s.len / 2;
        const dx = midX - pointer.x;
        const dy = s.y - pointer.y;
        const dist2 = dx * dx + dy * dy;
        const target = dist2 < radius * radius * 4 ? Math.sign(dy || 1) * 70 * Math.exp(-dist2 / (radius * radius)) : 0;
        s.offset += (target - s.offset) * 0.08;

        const path = paths[bucketKey(s)];
        path.moveTo(s.x, s.y);
        if (Math.abs(s.offset) < 0.05) path.lineTo(s.x + s.len, s.y);
        else path.quadraticCurveTo(midX, s.y + s.offset * 2, s.x + s.len, s.y);
      }
      for (let k = 0; k < BUCKETS; k++) {
        ctx.strokeStyle = styles[k].stroke;
        ctx.lineWidth = styles[k].width;
        ctx.stroke(paths[k]);
      }
    };

    const loop = () => {
      draw(true);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduce || !visible || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      pointer.vx = x - pointer.x;
      pointer.x = x;
      pointer.y = e.clientY - rect.top;
      boost = Math.min(2.5, boost + Math.abs(pointer.vx) * 0.004);
    };
    const onPointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    resize();
    draw(false);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      // Hide the canvas outright while it is off screen: merely having it in
      // the page, idle, added ~9 ms to every scroll frame further down.
      canvas.style.visibility = visible ? "" : "hidden";
      if (visible) start();
      else stop();
    });
    io.observe(canvas);

    const ro = new ResizeObserver(() => {
      resize();
      draw(false);
    });
    ro.observe(canvas);

    const host = canvas.parentElement ?? canvas;
    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
