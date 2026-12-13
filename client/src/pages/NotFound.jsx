import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-24 sm:px-8 lg:px-12">
      <div className="surface-card max-w-lg rounded-lg p-8">
        <span className="font-ui text-sm tabular-nums text-[#f5f5f4]">404</span>
        <h1 className="font-display mt-2 text-3xl text-[#f5f5f4]">Signal lost</h1>
        <p className="font-body mt-3 text-sm text-[#a1a1aa]">
          That coordinate does not exist in CORE. Return to the home page or open the Solar System explorer.
        </p>
        <div className="mt-6 flex gap-3">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center rounded-md liquid-pill-primary px-4 py-2 font-ui text-sm font-medium hover:bg-[#d4d4d8]"
          >
            Back home
          </Link>
          <Link
            to="/solar-system"
            className="inline-flex min-h-[44px] items-center liquid-pill px-4 py-2 font-ui text-sm text-[#f5f5f4] hover:border-[#f5f5f4]"
          >
            Solar System
          </Link>
        </div>
      </div>
    </section>
  );
}
