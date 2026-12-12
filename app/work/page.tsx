import type { Metadata } from "next";
import { FloatingNav } from "@/components/studio/floating-nav";
import { WorkPage } from "@/components/studio/work-page";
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
          <WorkPage />
        </main>
        <StudioFooter />
      </PageTransition>
    </div>
  );
}
