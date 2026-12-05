import type { Metadata } from "next";
import { STUDIO_INFO } from "@/lib/studio-data";
import { FloatingNav } from "@/components/studio/floating-nav";
import { WorkCards } from "@/components/studio/work-cards";
import { WorkList } from "@/components/studio/work-index";
import { StudioFooter } from "@/components/studio/studio-footer";
import { PageTransition } from "@/components/studio/page-transition";

export const metadata: Metadata = {
  alternates: { canonical: "/work" },
  title: "Case studies — RCintel Design Studio",
  description: "Brand, product and web case studies by RCintel Design Studio, told end to end.",
};

export default function CaseStudiesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-rc-paper text-rc-night">
      <FloatingNav />
      <PageTransition>
        <main className="flex-1">
          <WorkCards />

          <section aria-labelledby="index-title" className="mx-2 rounded-[2rem] bg-rc-night px-4 py-24 text-rc-paper sm:mx-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl">
              <div className="mb-10 flex items-end justify-between gap-6">
                <h2 id="index-title" className="font-heading text-3xl font-semibold tracking-[-0.04em] sm:text-5xl">
                  Index
                </h2>
                <a
                  href={`mailto:${STUDIO_INFO.email}?subject=${encodeURIComponent("Request walkthrough of active RCintel commissions")}`}
                  className="text-sm text-rc-blue-300 underline decoration-rc-blue/50 underline-offset-4 hover:text-rc-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rc-blue"
                >
                  More client work is under NDA. Ask for a walkthrough.
                </a>
              </div>
              <WorkList />
            </div>
          </section>
        </main>
        <StudioFooter />
      </PageTransition>
    </div>
  );
}
