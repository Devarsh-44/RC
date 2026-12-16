import type { Metadata } from "next";
import { MantissaMedia } from "@/components/mantissa/media";

export const metadata: Metadata = {
  alternates: { canonical: "/media" },
  title: "Media | Mantissa",
  description: "Films and posters from Mantissa: launch films, campaign cuts and poster design.",
};

export default function Media() {
  return <MantissaMedia />;
}
