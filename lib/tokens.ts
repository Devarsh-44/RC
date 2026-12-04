/**
 * Brand colours for consumers that cannot read CSS custom properties
 * (WebGL shaders, <canvas>). Everything that renders through CSS should use
 * the Tailwind tokens (bg-rc-night, text-rc-almond...) or var(--rc-*) instead.
 * Keep in sync with :root / @theme in app/globals.css.
 */
export const BRAND = {
  night: "#1F2A36",
  deep: "#2B3A4C",
  blue: "#7393B3",
  blue300: "#9DB4CB",
  almond: "#E1D4C0",
  paper: "#F3EEE5",
  foil: "#C9B89A",
} as const;
