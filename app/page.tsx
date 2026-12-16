import type { Metadata } from "next";
import { MantissaHome } from "@/components/mantissa/mantissa-home";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <MantissaHome />;
}
