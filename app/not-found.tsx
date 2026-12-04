import type { Metadata } from "next";
import Link from "next/link";
import { FloatingNav } from "@/components/studio/floating-nav";
import { StudioFooter } from "@/components/studio/studio-footer";
import { PageTransition } from "@/components/studio/page-transition";

export const metadata: Metadata = {
  title: "Page not found — RCintel Design Studio",
  robots: { index: false },
};

const LINKS = [
  { href: "/work", label: "Case studies" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
];

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-rc-night text-rc-paper">
      <FloatingNav />
      <PageTransition>
        <main className="flex flex-1 items-center">
          <section className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-4 pb-24 pt-40 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-8">
              <p className="font-mono text-sm tabular-nums text-rc-blue-300">Error 404</p>
              <h1 className="mt-4 font-heading text-[clamp(3.5rem,11vw,9rem)] font-semibold leading-[0.92] tracking-[-0.055em] text-rc-paper">
                Off track.
              </h1>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-rc-almond/80">
                This page doesn&apos;t exist, or it moved. Head back to the pit lane and pick up from there.
              </p>
              <Link
                href="/"
                className="rc-pressable mt-10 inline-flex items-center rounded-full bg-rc-almond px-6 py-3 text-sm font-medium text-rc-night hover:bg-rc-paper"
              >
                Back to home
              </Link>
            </div>
            <nav aria-label="Elsewhere on the site" className="self-end lg:col-span-4">
              <ul className="border-t border-rc-almond/14">
                {LINKS.map((l) => (
                  <li key={l.href} className="border-b border-rc-almond/14">
                    <Link
                      href={l.href}
                      className="flex items-center justify-between py-4 font-heading text-xl tracking-[-0.02em] text-rc-paper transition-colors duration-200 hover:text-rc-almond"
                    >
                      {l.label}
                      <span aria-hidden="true" className="text-rc-blue-300">
                        &rarr;
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </section>
        </main>
        <StudioFooter />
      </PageTransition>
    </div>
  );
}
