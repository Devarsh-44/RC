import Image from "next/image";
import { ShiftLights } from "@/components/studio/motion-primitives";

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-rc-night px-6">
      <Image
        src="/brand/rcintel-mark-mono-cream.svg"
        alt="RCintel"
        width={80}
        height={64}
        priority
        unoptimized
        className="h-16 w-20 animate-pulse"
      />
      <ShiftLights />
    </div>
  );
}
