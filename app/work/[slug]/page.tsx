import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Anton } from "next/font/google";
import { CASE_STUDIES, getCaseStudyBySlug } from "@/lib/studio-data";
import { FloatingNav } from "@/components/studio/floating-nav";
import { StudioFooter } from "@/components/studio/studio-footer";
import { CasePage } from "@/components/studio/case-page";
import { PageTransition } from "@/components/studio/page-transition";

/**
 * Blocking on purpose: case pages are static data, so waiting for them costs
 * nothing, and rendering in the navigation's own commit is what lets the
 * project art morph from its thumbnail into this cover (no Suspense fallback).
 */
export const instant = false;

/** Condensed poster type for the big words on case studies. */
const poster = Anton({ weight: "400", subsets: ["latin"], variable: "--font-poster", display: "swap" });

export function generateStaticParams() {
  return CASE_STUDIES.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);
  if (!study) return { title: "Case Study Not Found — RCintel Design Studio" };
  return {
    title: `${study.shortTitle} — RCintel Design Studio`,
    description: study.summary,
    alternates: { canonical: `/work/${study.slug}` },
    openGraph: { type: "article", title: study.shortTitle, description: study.summary },
  };
}

async function CaseStudyContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);
  if (!study) notFound();

  // key: remount on navigation between studies so GSAP/ScrollTrigger re-init cleanly
  return <CasePage key={study.slug} study={study} />;
}

export default function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <div className={`${poster.variable} flex min-h-screen flex-col bg-rc-paper text-rc-night`}>
      <FloatingNav />
      <PageTransition>
        <main className="flex-1">
          <CaseStudyContent params={params} />
        </main>
        <StudioFooter />
      </PageTransition>
    </div>
  );
}
