/**
 * Mantissa colours (the rc-* names are kept) for consumers that cannot read CSS custom properties
 * (WebGL shaders, <canvas>). Everything that renders through CSS should use
 * the Tailwind tokens (bg-rc-night, text-rc-almond...) or var(--rc-*) instead.
 * Keep in sync with :root / @theme in app/globals.css.
 */
export const BRAND = {
  night: "#0D0E10",
  deep: "#1C1E22",
  blue: "#8A8D92",
  blue300: "#8A8D92",
  almond: "#F1EFEA",
  paper: "#F1EFEA",
  foil: "#8A8D92",
  neon: "#E7FF40",
} as const;
