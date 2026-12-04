"use client";

import { useEffect, useState } from "react";
import { STUDIO_INFO } from "@/lib/studio-data";

function useIstTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Kolkata",
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

/** Bottom-of-hero meta bar: disciplines, live studio clock, availability. */
export function HeroMeta() {
  const time = useIstTime();

  return (
    <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 border-t border-rc-almond/12 py-5 text-sm text-rc-blue-300">
      <span className="hidden sm:block">Brand, product, web and motion</span>

      <span className="flex items-center gap-2">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rc-foil opacity-60 motion-reduce:animate-none" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-rc-foil" />
        </span>
        <span className="text-rc-almond">Studio time, India</span>
        <span suppressHydrationWarning className="tabular-nums">
          {time ?? "--:--"} IST
        </span>
      </span>

      <span className="hidden md:block">{STUDIO_INFO.launchDate}</span>
    </div>
  );
}
