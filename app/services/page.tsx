import type { Metadata } from "next";
import { MantissaServices } from "@/components/mantissa/services";

export const metadata: Metadata = {
  alternates: { canonical: "/services" },
  title: "Services | Mantissa",
  description: "Brand identity, product UI/UX, websites, design systems and data interfaces, designed and built by Mantissa.",
};

export default function ServicesPage() {
  return <MantissaServices />;
}
