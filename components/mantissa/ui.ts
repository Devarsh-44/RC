/**
 * Shared classes for the Mantissa bento (brand book v1.1, logo board).
 * Tiles: graphite on obsidian with a 1px ash hairline, or pearl. 22px radius,
 * 20px gaps, no shadows. Neon only as small points.
 */
export const label = "font-mono text-[11px] uppercase leading-4 tracking-[0.12em] text-mn-ash";
export const tile = "relative flex min-w-0 flex-col gap-6 overflow-hidden rounded-[22px] border border-mn-ash/20 bg-mn-graphite p-6 text-mn-pearl sm:p-8";
export const pearlTile = "relative flex min-w-0 flex-col gap-6 overflow-hidden rounded-[22px] bg-mn-pearl p-6 text-mn-obsidian sm:p-8";
export const grid = "mx-auto grid w-full max-w-[1240px] grid-cols-1 gap-4 md:grid-cols-6 md:gap-5 xl:grid-cols-12";
export const h1 = "font-display text-[clamp(44px,6vw,92px)] font-light leading-[1.02] tracking-[-0.01em]";
export const h2 = "font-display text-[clamp(32px,3.2vw,44px)] font-light leading-[1.08]";
export const body = "max-w-[38em] text-[16px] leading-[26px]";
export const btnPearl =
  "inline-flex h-11 w-fit items-center gap-2 rounded-full bg-mn-pearl px-5 text-[14px] font-medium text-mn-obsidian transition-colors duration-200 hover:bg-white";
export const btnObsidian =
  "inline-flex h-11 w-fit items-center gap-2 rounded-full bg-mn-obsidian px-5 text-[14px] font-medium text-mn-pearl transition-colors duration-200 hover:bg-mn-graphite";
export const btnLine =
  "inline-flex h-11 w-fit items-center gap-2 rounded-full border border-mn-ash/60 px-5 text-[14px] font-medium text-mn-pearl transition-colors duration-200 hover:border-mn-pearl";
export const textLink = "underline decoration-current/30 underline-offset-4 transition-colors duration-200 hover:decoration-current";

/** Two-digit index, as on the board's sketch strip. */
export const nn = (i: number) => String(i + 1).padStart(2, "0");
