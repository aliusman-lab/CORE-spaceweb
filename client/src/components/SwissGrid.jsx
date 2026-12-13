export default function SwissGrid() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12"
    >
      <div className="grid h-full w-full grid-cols-2 lg:grid-cols-4">
        <div className="border-l border-white/[0.04]" />
        <div className="border-l border-white/[0.04]" />
        <div className="hidden border-l border-white/[0.04] lg:block" />
        <div className="hidden border-l border-r border-white/[0.04] lg:block" />
      </div>
    </div>
  );
}
