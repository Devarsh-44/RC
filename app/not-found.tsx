import type { Metadata } from "next";
import Link from "next/link";
import { MnShell } from "@/components/mantissa/shell";
import { btnPearl, grid, h1, label, pearlTile, tile } from "@/components/mantissa/ui";

export const metadata: Metadata = {
  title: "Page not found | Mantissa",
  robots: { index: false },
};

const LINKS = [
  { href: "/work", label: "Case studies" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
];

export default function NotFound() {
  return (
    <MnShell>
      <div className={grid}>
        <section aria-labelledby="nf-h" className={`${tile} min-h-[420px] justify-between md:col-span-6 xl:col-span-8`}>
          <p className={label}>Error 404</p>
          <h1 id="nf-h" className={`${h1} mn-rise`}>
            Not exact.
          </h1>
          <p className="max-w-[32em] text-[16px] leading-[26px] text-mn-pearl/85">This page doesn&apos;t exist, or it moved. Start again from the home page.</p>
          <Link href="/" className={btnPearl}>
            Back to home
          </Link>
        </section>
        <nav aria-label="Elsewhere on the site" className={`${pearlTile} justify-end md:col-span-6 xl:col-span-4`}>
          <ul className="border-t border-mn-obsidian/15">
            {LINKS.map((l) => (
              <li key={l.href} className="border-b border-mn-obsidian/15">
                <Link href={l.href} className="flex items-center justify-between py-4 text-[18px]">
                  {l.label}
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </MnShell>
  );
}
