import type { Metadata } from "next";
import { HomeExperience } from "@/components/studio/home-experience";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <HomeExperience />;
}
