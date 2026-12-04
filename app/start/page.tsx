import { Suspense } from "react";
import type { Metadata } from "next";
import { FloatingNav } from "@/components/studio/floating-nav";
import { StartOnboarding } from "@/components/studio/start-onboarding";
import { StudioFooter } from "@/components/studio/studio-footer";
import { PageTransition } from "@/components/studio/page-transition";

export const metadata: Metadata = {
  alternates: { canonical: "/start" },
  title: "Start a project — RCintel Design Studio",
  description: "Brief RCintel Design Studio on a brand, product, website, design system or data interface project.",
};

/** ?type=brand|product|website|system|data opens that card straight away (linked from /services). */
async function Onboarding({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  return <StartOnboarding key={type ?? "none"} initialType={type} />;
}

export default function StartPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  return (
    <div className="flex min-h-screen flex-col bg-rc-paper text-rc-night">
      <FloatingNav />
      <PageTransition>
        <main className="flex-1">
          <Suspense fallback={<StartOnboarding />}>
            <Onboarding searchParams={searchParams} />
          </Suspense>
        </main>
        <StudioFooter />
      </PageTransition>
    </div>
  );
}
