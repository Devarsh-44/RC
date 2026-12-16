import { Suspense } from "react";
import type { Metadata } from "next";
import { MnShell } from "@/components/mantissa/shell";
import { MantissaStart } from "@/components/mantissa/start";

export const metadata: Metadata = {
  alternates: { canonical: "/start" },
  title: "Start a project | Mantissa",
  description: "Brief Mantissa on a brand, product, website, design system or data interface project.",
};

/** ?type=brand|product|website|system|data picks that project type (linked from /services). */
async function Brief({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  return <MantissaStart key={type ?? "none"} initialType={type} />;
}

export default function StartPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  return (
    <MnShell>
      <Suspense fallback={<MantissaStart />}>
        <Brief searchParams={searchParams} />
      </Suspense>
    </MnShell>
  );
}
