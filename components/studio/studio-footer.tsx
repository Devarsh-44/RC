import Link from "next/link";
import Image from "next/image";
import { STUDIO_INFO } from "@/lib/studio-data";
import { ShiftLights } from "@/components/studio/motion-primitives";

export function StudioFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-rc-almond/12 bg-rc-night px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:items-start">
          {/* Seal & Identity */}
          <div className="md:col-span-5 flex flex-col items-start gap-5">
            <div className="flex items-center gap-4">
              <Image
                src="/brand/rcintel-seal.svg"
                alt="RCintel Design Studio Seal"
                width={84}
                height={84}
                className="h-20 w-20"
              />
              <div>
                <Image
                  src="/brand/rcintel-signature-almond-for-dark.svg"
                  alt="RCintel"
                  width={120}
                  height={52}
                  className="h-10 w-auto"
                />
                <p className="mt-1.5 text-sm text-rc-blue-300">
                  {STUDIO_INFO.meaning}
                </p>
              </div>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-rc-blue-300">
              {STUDIO_INFO.tagline}
            </p>
            <ShiftLights />
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-sm text-rc-almond">
              Studio
            </h4>
            <ul className="rc-dim text-sm text-rc-blue-300 md:space-y-2.5">
              <li>
                <Link href="/work" className="inline-flex min-h-11 items-center md:min-h-0 transition-colors hover:text-rc-paper">
                  Case studies
                </Link>
              </li>
              <li>
                <Link href="/services" className="inline-flex min-h-11 items-center md:min-h-0 transition-colors hover:text-rc-paper">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/about" className="inline-flex min-h-11 items-center md:min-h-0 transition-colors hover:text-rc-paper">
                  About
                </Link>
              </li>
              <li>
                <Link href="/work/rcintel-brand-system" className="inline-flex min-h-11 items-center md:min-h-0 transition-colors hover:text-rc-paper">
                  Brand Kit v2.0
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-sm text-rc-almond">
              Direct Contact
            </h4>
            <ul className="rc-dim text-sm text-rc-blue-300 md:space-y-2.5">
              <li>
                <a
                  href={`mailto:${STUDIO_INFO.email}`}
                  className="inline-flex min-h-11 items-center md:min-h-0 text-rc-paper underline decoration-rc-blue/50 underline-offset-4 transition-colors hover:decoration-rc-almond"
                >
                  {STUDIO_INFO.email}
                </a>
              </li>
              <li className="flex flex-wrap items-center gap-x-5 md:gap-4 md:pt-1">
                <a
                  href={STUDIO_INFO.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center md:min-h-0 text-sm transition-colors hover:text-rc-paper"
                >
                  GitHub
                </a>
                <a
                  href={STUDIO_INFO.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center md:min-h-0 text-sm transition-colors hover:text-rc-paper"
                >
                  LinkedIn
                </a>
                <a
                  href={STUDIO_INFO.portfolio}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center md:min-h-0 text-sm transition-colors hover:text-rc-paper"
                >
                  DevarshKotak.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-rc-almond/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-rc-blue-300">
            © 2026 {STUDIO_INFO.name}, founded by {STUDIO_INFO.founder}
          </p>
          <p className="text-sm text-rc-foil">
            {STUDIO_INFO.launchDate}, from {STUDIO_INFO.location}
          </p>
        </div>
      </div>

      {/* Subtle Peeking Pill Mascot (nod to Era Namjoshi's footer signature) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:flex items-center gap-2.5 absolute bottom-4 right-8 opacity-90"
      >
        <span className="text-xs text-rc-blue-300">
          Calm, exact, alive
        </span>
        <Image
          src="/brand/rcintel-badge.svg"
          alt=""
          width={44}
          height={44}
          className="h-11 w-11"
        />
      </div>
    </footer>
  );
}
