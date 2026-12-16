import type { Metadata } from "next";
import { MantissaWork } from "@/components/mantissa/work";

export const metadata: Metadata = {
  alternates: { canonical: "/work" },
  title: "Case studies | Mantissa",
  description: "Brand, product and web case studies by Mantissa, told end to end.",
};

export default function CaseStudiesPage() {
  return <MantissaWork />;
}
