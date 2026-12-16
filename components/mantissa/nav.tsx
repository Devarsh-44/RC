"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Mantissa nav: the lockup (its neon point is the only neon here), tab pills
 * like the logo board's "Logo · Mark · System · Touchpoints", and one pearl
 * button. A graphite bar so it reads on pearl case pages too.
 */
const LINKS = [
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/media", label: "Media" },
];

export function MnNav() {
  const path = usePathname() ?? "/";

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-[20px] border border-mn-ash/20 bg-mn-graphite/90 px-3 py-2.5 backdrop-blur-md sm:px-4 md:flex-nowrap">
        <Link href="/" aria-label="Mantissa, home" className="shrink-0 rounded-md px-1 py-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/mantissa/mantissa-lockup-dark.svg" alt="" width={144} height={38} className="h-auto w-[144px]" />
        </Link>

        <nav aria-label="Main" className="order-3 w-full overflow-x-auto md:order-none md:w-auto">
          <ul className="flex w-max items-center gap-1 rounded-full bg-mn-obsidian/60 p-1">
            {LINKS.map((l) => {
              const on = path === l.href || path.startsWith(`${l.href}/`);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={on ? "page" : undefined}
                    className={
                      on
                        ? "inline-flex h-9 items-center rounded-full bg-mn-pearl px-4 text-[14px] font-medium text-mn-obsidian"
                        : "inline-flex h-9 items-center rounded-full px-4 text-[14px] text-mn-ash transition-colors duration-200 hover:text-mn-pearl"
                    }
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <Link
          href="/start"
          aria-current={path.startsWith("/start") ? "page" : undefined}
          className="inline-flex h-10 shrink-0 items-center rounded-full bg-mn-pearl px-4 text-[14px] font-medium text-mn-obsidian transition-colors duration-200 hover:bg-white"
        >
          Start a project
        </Link>
      </div>
    </header>
  );
}
