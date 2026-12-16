/** Loading: the mark on obsidian, still (one fast moment per page, and this isn't one). */
export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-mn-obsidian px-6">
      <span className="grid h-24 w-24 place-items-center rounded-[24px] border border-mn-ash/20 bg-mn-graphite">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/mantissa/mantissa-mark-pearl.svg" alt="Mantissa" className="h-auto w-12" />
      </span>
    </div>
  );
}
