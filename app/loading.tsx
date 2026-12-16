import Image from "next/image";
import { ShiftLights } from "@/components/studio/motion-primitives";

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-rc-night px-6">
      <Image
        src="/mantissa/mantissa-mark-pearl.svg"
        alt="Mantissa"
        width={571}
        height={500}
        priority
        unoptimized
        className="h-16 w-auto animate-pulse"
      />
      <ShiftLights />
    </div>
  );
}
