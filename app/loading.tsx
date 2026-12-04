import Image from "next/image";
import { ShiftLights } from "@/components/studio/motion-primitives";

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-rc-night px-6">
      <Image
        src="/brand/rcintel-badge.svg"
        alt="RCintel"
        width={64}
        height={64}
        priority
        className="h-16 w-16 animate-pulse"
      />
      <ShiftLights />
    </div>
  );
}
