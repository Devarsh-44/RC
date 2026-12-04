import { CASE_STUDIES, getCaseStudyBySlug } from "@/lib/studio-data";
import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "RCintel case study";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return CASE_STUDIES.map((s) => ({ slug: s.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);
  return renderOg({
    kicker: study ? `Case study, ${study.year}` : "Case study",
    title: study?.shortTitle ?? "RCintel",
    footer: study ? study.tags.join(" / ") : "RCintel Design Studio",
  });
}
