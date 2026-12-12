import type { Metadata } from "next";
import { FloatingNav } from "@/components/studio/floating-nav";
import { StudioFooter } from "@/components/studio/studio-footer";
import { ServicesPage as ServicesPoster } from "@/components/studio/services-page";
import { PageTransition } from "@/components/studio/page-transition";

export const metadata: Metadata = {
  alternates: { canonical: "/services" },
  title: "Services — RCintel Design Studio",
  description: "Brand identity, product UI/UX, websites and motion, design systems, and data interfaces.",
};

export default function ServicesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-rc-paper text-rc-night">
      <FloatingNav />
      <PageTransition>
        <main className="flex-1">
          <ServicesPoster />
        </main>
        <StudioFooter />
      </PageTransition>
    </div>
  );
}
