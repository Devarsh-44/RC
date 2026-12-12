"use client";

import { useEffect, useState } from "react";
import { FloatingNav } from "@/components/studio/floating-nav";
import { HeroStage } from "@/components/studio/hero-stage";
import { HomeWork } from "@/components/studio/home-work";
import { ServicesStack, OnePerson, CapsuleSwitch, HomeFaq, ClosingCard } from "@/components/studio/home-sections";
import { StudioFooter } from "@/components/studio/studio-footer";
import { onReveal } from "@/lib/horizon";
import { PageTransition } from "@/components/studio/page-transition";

/**
 * Home: a light page with dark rounded bands.
 *  1. Hero (dark): headline, brand-card reel, CTAs.
 *  2. Selected work: big title, project index, colour bands (as on /work).
 *  3. Services (dark): the /services look, index with prices and a picture.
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

          <HomeWork />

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
