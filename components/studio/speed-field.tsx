"use client";

import { useEffect, useRef } from "react";

/**
 * 2D-canvas "speed field": horizontal streaks drifting past like data on a
 * pit wall. Streaks near the pointer bend away from it (spring-smoothed), and
 * pointer speed briefly raises the field's velocity.
 *
 * Perf: DPR capped at 2, renders only while on screen and the tab is visible,
 * one path per colour bucket. Reduced motion: a single still frame.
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
      // Phones: 1x pixels and fewer streaks; the field is soft enough not to need more.
      dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1 : 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(160, Math.max(w < 768 ? 36 : 60, (w * h) / (w < 768 ? 14000 : 9000))));
      streaks = Array.from({ length: count }, () => makeStreak(true));
    };

    const draw = (step: boolean) => {
      ctx.clearRect(0, 0, w, h);
      boost *= 0.94;
      const radius = Math.min(220, w * 0.18);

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

        ctx.strokeStyle = `rgba(${COLORS[s.color].stroke}, ${s.alpha})`;
        ctx.lineWidth = s.width;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.quadraticCurveTo(midX, s.y + s.offset * 2, s.x + s.len, s.y);
        ctx.stroke();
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
