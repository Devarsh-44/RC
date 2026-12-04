import type { Metadata } from "next";
import { FloatingNav } from "@/components/studio/floating-nav";
import { StudioFooter } from "@/components/studio/studio-footer";
import { ServicesEditorial } from "@/components/studio/services-editorial";
import { PageTransition } from "@/components/studio/page-transition";

export const metadata: Metadata = {
  alternates: { canonical: "/services" },
  title: "Services — RCintel Design Studio",
  description: "Brand identity, product UI/UX, websites and motion, design systems, and data interfaces.",
};

export default function ServicesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-rc-ink text-rc-paper">
      <FloatingNav />
      <PageTransition>
        <main className="flex-1">
          <ServicesEditorial />
        </main>
        <StudioFooter />
      </PageTransition>
    </div>
  );
}
