/**
 * Mantissa keeps the site still (brand book v1.1: one fast moment per page,
 * everything else still). Components that used motion/react's
 * useReducedMotion take this instead, so they always render their still path.
 */
export function useReducedMotion() {
  return true;
}
