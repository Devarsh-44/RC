"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "@phosphor-icons/react";
import { STUDIO_INFO } from "@/lib/studio-data";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Case studies", href: "/work" },
  { label: "Media", href: "/media" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/#contact" },
];

export function FloatingNav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4 sm:pt-5 pointer-events-none">
        <nav
          aria-label="Primary"
          className="pointer-events-auto flex w-full max-w-6xl items-center justify-between gap-4 rounded-[20px] border border-rc-almond/10 bg-rc-deep/95 px-3 py-2.5"
        >
          <Link
            href="/"
            className="flex items-center pl-2 pr-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rc-blue rounded-xl"
            aria-label="Mantissa, home"
          >
            {/* The lockup file as supplied: its viewBox already holds the 1g
                clear space, and it never goes below 140px wide. */}
            <Image
              src="/mantissa/mantissa-lockup-dark.svg"
              alt="Mantissa"
              width={148}
              height={39}
              priority
              unoptimized
              className="h-auto w-[148px]"
            />
          </Link>

          <ul className="rc-dim hidden md:flex items-center gap-1">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rounded-full px-3.5 py-1.5 text-sm text-rc-blue-300 transition-[color,background-color,opacity] duration-300 hover:bg-rc-almond/8 hover:text-rc-paper"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <Link
              href="/start"
              className="group rc-pressable hidden sm:inline-flex items-center gap-2 rounded-full bg-rc-paper py-1 pl-3.5 pr-1 text-xs font-medium text-rc-night hover:bg-rc-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue"
            >
              <span>Start a project</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rc-night/10 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="h-3.5 w-3.5" weight="bold" />
              </span>
            </Link>

            {/* Fluid Hamburger Morph */}
            <button
              type="button"
              onClick={() => setOpen((prev) => !prev)}
              aria-expanded={open}
              aria-label={open ? "Close menu" : "Open menu"}
              className="rc-pressable relative flex h-9 w-9 items-center justify-center rounded-full border border-rc-almond/15 bg-rc-deep/60 text-rc-paper md:hidden cursor-pointer"
            >
              <span className="sr-only">Menu</span>
              <span
                className={cn(
                  "absolute h-[1.5px] w-4 bg-current transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
                  open ? "translate-y-0 rotate-45" : "-translate-y-1.5"
                )}
              />
              <span
                className={cn(
                  "absolute h-[1.5px] w-4 bg-current transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
                  open ? "translate-y-0 -rotate-45" : "translate-y-1.5"
                )}
              />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Full-Screen Glass Drawer with Staggered Reveal */}
      <div
        aria-hidden={!open}
        className={cn(
          "fixed inset-0 z-40 flex flex-col justify-between bg-rc-night/98 px-6 pb-10 pt-28 transition-opacity duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] md:hidden",
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        <nav aria-label="Mobile" className="rc-dim flex flex-col gap-3">
          {NAV_LINKS.map((item, idx) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              style={{ transitionDelay: open ? `${idx * 55}ms` : "0ms" }}
              className={cn(
                "font-display text-[2.5rem] leading-tight text-rc-paper py-2 border-b border-rc-almond/10 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]",
                open ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-3">
          <p className="mb-1 text-sm text-rc-blue-300">
            {STUDIO_INFO.launchDate}, from {STUDIO_INFO.location}
          </p>
          <a
            href={`mailto:${STUDIO_INFO.email}`}
            className="inline-flex items-center justify-between rounded-2xl border border-rc-almond/15 bg-rc-deep/50 px-5 py-4 text-sm font-medium text-rc-almond"
          >
            <span>{STUDIO_INFO.email}</span>
            <ArrowUpRight className="h-4 w-4" weight="bold" />
          </a>
          <a
            href={STUDIO_INFO.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-between rounded-2xl border border-rc-almond/15 bg-rc-deep/50 px-5 py-4 text-sm font-medium text-rc-almond"
          >
            <span>Instagram {STUDIO_INFO.instagramHandle}</span>
            <ArrowUpRight className="h-4 w-4" weight="bold" />
          </a>
        </div>
      </div>
    </>
  );
}
