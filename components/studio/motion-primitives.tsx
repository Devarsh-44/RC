"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/still";
import { ArrowUpRight } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

// Matches RISE in lib/gsap.ts: same distance, length and expo-out curve.
const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface RevealBlockProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function RevealBlock({ children, className, delay = 0 }: RevealBlockProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, transform: "translateY(36px)" }}
      whileInView={{ opacity: 1, transform: "translateY(0px)" }}
      viewport={{ once: true, margin: "-64px" }}
      transition={{ duration: 0.95, delay, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Official 8-LED shift-light motif from RCintel Brand Kit v2:
 * 4 lit in Champagne Foil (#C9B89A), 2 in Blue-Gray (#7393B3), 2 in Deep Slate (#2B3A4C).
 */
export function ShiftLights({ className }: { className?: string }) {
  const leds = [
    "var(--rc-foil)",
    "var(--rc-foil)",
    "var(--rc-foil)",
    "var(--rc-foil)",
    "var(--rc-blue)",
    "var(--rc-blue)",
    "var(--rc-deep)",
    "var(--rc-deep)",
  ];

  return (
    <div
      aria-hidden="true"
      className={cn("inline-flex items-center gap-1.5", className)}
    >
      {leds.map((color, idx) => (
        <span
          key={idx}
          className="h-2 w-1.5 rounded-[2px]"
          style={{ backgroundColor: color }}
        />
      ))}
    </div>
  );
}

interface PillButtonProps {
  href?: string;
  onClick?: () => void;
  children: ReactNode;
  variant?: "almond" | "night" | "outline";
  className?: string;
  external?: boolean;
}

/**
 * Button-in-Button trailing icon architecture:
 * Rounded pill with nested circular icon wrapper that translates diagonally on hover.
 */
export function PillButton({
  href,
  onClick,
  children,
  variant = "almond",
  className,
  external = false,
}: PillButtonProps) {
  const styles = {
    almond:
      "bg-rc-almond text-rc-night hover:bg-rc-paper",
    night:
      "bg-rc-night text-rc-paper hover:bg-rc-deep",
    outline:
      "bg-transparent text-rc-paper ring-1 ring-rc-almond/25 hover:ring-rc-almond/55 hover:bg-rc-almond/5",
  }[variant];

  const circleStyles = {
    almond: "bg-rc-night/10 text-rc-night",
    night: "bg-rc-paper/12 text-rc-paper",
    outline: "bg-rc-almond/12 text-rc-almond",
  }[variant];

  const inner = (
    <>
      <span className="pl-1 pr-2 text-sm font-medium tracking-[-0.01em]">
        {children}
      </span>
      <span
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105",
          circleStyles
        )}
      >
        <ArrowUpRight className="h-4 w-4" weight="bold" />
      </span>
    </>
  );

  const baseClass = cn(
    "group rc-pressable inline-flex items-center gap-2 rounded-full py-1.5 pl-4 pr-1.5 cursor-pointer select-none",
    styles,
    className
  );

  if (href) {
    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={baseClass}
        >
          {inner}
        </a>
      );
    }
    return (
      <Link href={href} className={baseClass}>
        {inner}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={baseClass}>
      {inner}
    </button>
  );
}
