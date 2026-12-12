import type { Metadata } from "next";
import { Anton } from "next/font/google";
import { FloatingNav } from "@/components/studio/floating-nav";
import { StudioFooter } from "@/components/studio/studio-footer";
import { AboutJourney } from "@/components/studio/about-journey";
import { PageTransition } from "@/components/studio/page-transition";

/** Condensed poster type, used only for the big words on this page. */
const poster = Anton({ weight: "400", subsets: ["latin"], variable: "--font-poster", display: "swap" });

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About — RCintel Design Studio",
  description: "From Computer Science to design: the story behind RCintel Design Studio and its founder, Devarsh Kotak.",
};

export default function AboutPage() {
  return (
    <div className={`${poster.variable} flex min-h-screen flex-col bg-rc-paper text-rc-night`}>
      <FloatingNav />
      <PageTransition>
        <main className="flex-1">
          <AboutJourney />
        </main>
        <StudioFooter />
      </PageTransition>
    </div>
  );
}
