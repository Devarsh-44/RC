import type { ReactNode } from "react";
import { MnNav } from "./nav";
import { MnFooter } from "./footer";

/** Page frame for every Mantissa page: obsidian field with grain, nav, footer. */
export function MnShell({ children }: { children: ReactNode }) {
  return (
    <div className="mn-grain flex min-h-screen flex-col bg-mn-obsidian text-mn-pearl">
      <MnNav />
      <main id="top" className="flex-1 px-3 pb-6 pt-[132px] sm:px-5 md:pt-[104px]">
        {children}
      </main>
      <MnFooter />
    </div>
  );
}
