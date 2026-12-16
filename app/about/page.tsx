import type { Metadata } from "next";
import { MantissaAbout } from "@/components/mantissa/about";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About | Mantissa",
  description: "From Computer Science to design: the story behind Mantissa and its founder, Devarsh Kotak.",
};

export default function AboutPage() {
  return <MantissaAbout />;
}
