import Image from "next/image";

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-rc-night px-6">
      <Image
        src="/mantissa/mantissa-badge-dark.svg"
        alt="Mantissa"
        width={64}
        height={64}
        priority
        unoptimized
        className="h-16 w-16"
      />
    </div>
  );
}
