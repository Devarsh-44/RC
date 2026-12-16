import type { Metadata } from "next";
import { FloatingNav } from "@/components/studio/floating-nav";
import { StudioFooter } from "@/components/studio/studio-footer";
import { MediaPage } from "@/components/studio/media-page";
import { PageTransition } from "@/components/studio/page-transition";

export const metadata: Metadata = {
  alternates: { canonical: "/media" },
  title: "Media | Mantissa",
  description: "Films and posters from Mantissa: launch films, campaign cuts and poster design.",
};

export default function Media() {
  return (
    <div className="flex min-h-screen flex-col bg-rc-paper text-rc-night">
      <FloatingNav />
      <PageTransition>
        <main className="flex-1">
          <MediaPage />
        </main>
        <StudioFooter />
      </PageTransition>
    </div>
  );
}
