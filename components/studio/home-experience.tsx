"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CASE_STUDIES } from "@/lib/studio-data";
import { FloatingNav } from "@/components/studio/floating-nav";
import { HeroStage } from "@/components/studio/hero-stage";
import { WorkCards } from "@/components/studio/work-cards";
import { ServicesStack, OnePerson, CapsuleSwitch, HomeFaq, ClosingCard } from "@/components/studio/home-sections";
import { StudioFooter } from "@/components/studio/studio-footer";
import { onReveal } from "@/lib/horizon";
import { PageTransition } from "@/components/studio/page-transition";

/**
 * Home: a light page with dark rounded bands.
 *  1. Hero (dark): headline, brand-card reel, CTAs.
 *  2. Selected work: the colour project cards (colour flood into each case).
 *  3. Services (dark): sticky title, cards that stack as you scroll.
 *  4. One person: headline with inline picture chips, disciplines marquee.
 *  5. The capsule toggle: the brand moment.
 *  6. Questions clients ask (dark).
 *  7. Let's build: closing card (#contact).
 */
export function HomeExperience() {
  const [heroReady, setHeroReady] = useState(false);
  useEffect(() => onReveal(() => setHeroReady(true)), []);

  return (
    <div className="flex min-h-screen flex-col bg-rc-paper text-rc-night">
      <FloatingNav />
      <PageTransition>
        <main className="flex-1">
          <div className="overflow-clip rounded-b-[2rem] bg-rc-night text-rc-paper">
            <HeroStage ready={heroReady} />
          </div>

          <WorkCards studies={CASE_STUDIES} title="Selected work." lede="Five projects, each told end to end." level="h2" className="pb-8 pt-24 sm:pt-28" />
          <div className="mb-24 flex justify-center">
            <Link
              href="/work"
              className="rc-pressable inline-flex h-11 items-center rounded-full bg-rc-night px-6 text-sm font-medium text-rc-paper hover:bg-rc-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rc-blue"
            >
              All case studies
            </Link>
          </div>

          <ServicesStack />
          <OnePerson />
          <CapsuleSwitch />
          <div className="h-6" />
          <HomeFaq />
          <ClosingCard />
        </main>
        <StudioFooter />
      </PageTransition>
    </div>
  );
}
