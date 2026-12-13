import { Link } from 'react-router-dom';

export default function About() {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="max-w-3xl space-y-10">
        <div className="border-b border-white/[0.08] pb-8">
          <h1 className="font-display text-3xl text-[#f5f5f4] sm:text-5xl">About CORE</h1>
          <p className="font-body mt-4 text-base text-[#a1a1aa]">
            CORE brings selected planetary facts, live NASA near-Earth asteroid data, astronomy photography, a 2D orbit simulator, and an AI space scientist into one focused learning workspace.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="font-display text-2xl text-[#f5f5f4]">Data sources and credits</h2>
          <ul className="space-y-2 font-body text-sm text-[#a1a1aa]">
            <li>• Near-Earth asteroid telemetry from NASA NeoWs (Near Earth Object Web Service) and JPL Small-Body Database.</li>
            <li>• Daily astronomy photography and explanations from NASA Astronomy Picture of the Day (APOD).</li>
            <li>• Planetary and mission photography from the NASA Image and Video Library.</li>
            <li>• Conversational explanations and mission report drafting powered by Google Gemini via server-side API.</li>
          </ul>
        </div>

        <div className="surface-card rounded-lg p-6">
          <h2 className="font-display text-xl text-[#f5f5f4]">Educational limitations</h2>
          <p className="font-body mt-3 text-sm text-[#a1a1aa]">
            CORE is strictly an educational platform. The 2D Orbit Simulator uses a simplified two-body Newtonian model that omits atmospheric drag, radiation pressure, and multi-body perturbations. ORBIT AI can make mistakes and must never be used for real spacecraft operations, flight planning, or navigation.
          </p>
        </div>

        <div className="space-y-2 border-t border-white/[0.08] pt-8">
          <h2 className="font-display text-xl text-[#f5f5f4]">Contact</h2>
          <p className="font-body text-sm text-[#a1a1aa]">
            Questions or feedback? Reach out at <span className="text-[#f5f5f4]">contact@core-space.example</span> (placeholder).
          </p>
          <div className="pt-4">
            <Link
              to="/solar-system"
              className="inline-flex min-h-[44px] items-center rounded-md liquid-pill-primary px-5 py-2.5 font-ui text-sm font-medium hover:bg-[#d4d4d8]"
            >
              Start exploring
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
