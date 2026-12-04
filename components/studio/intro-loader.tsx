"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

const EASE_IN_OUT: [number, number, number, number] = [0.77, 0, 0.175, 1];
const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

const LEDS = [
  "var(--rc-foil)",
  "var(--rc-foil)",
  "var(--rc-foil)",
  "var(--rc-foil)",
  "var(--rc-blue)",
  "var(--rc-blue)",
  "var(--rc-deep)",
  "var(--rc-deep)",
];

interface IntroLoaderProps {
  onComplete: () => void;
}

export function IntroLoader({ onComplete }: IntroLoaderProps) {
  const shouldReduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (shouldReduceMotion) {
      setVisible(false);
      onComplete();
      return;
    }

    const revealTimer = window.setTimeout(() => {
      onComplete();
    }, 760);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, 950);

    return () => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(hideTimer);
    };
  }, [shouldReduceMotion, onComplete]);

  if (shouldReduceMotion) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 1, transform: "translateY(0%)" }}
          exit={{ opacity: 0, transform: "translateY(-100%)" }}
          transition={{ duration: 0.55, ease: EASE_IN_OUT }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-rc-night px-6"
        >
          <motion.div
            initial={{ opacity: 0, transform: "scale(0.95)" }}
            animate={{ opacity: 1, transform: "scale(1)" }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="flex flex-col items-center gap-7"
          >
            <Image
              src="/brand/rcintel-signature-foil-for-dark.svg"
              alt="RCintel"
              width={220}
              height={96}
              priority
              className="h-24 w-auto sm:h-28"
            />
            <div className="flex items-center gap-2">
              {LEDS.map((color, idx) => (
                <motion.span
                  key={idx}
                  initial={{ opacity: 0.15, transform: "scaleY(0.6)" }}
                  animate={{ opacity: 1, transform: "scaleY(1)" }}
                  transition={{
                    duration: 0.2,
                    delay: 0.12 + idx * 0.055,
                    ease: EASE_OUT,
                  }}
                  className="h-2.5 w-2 rounded-[2px]"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
