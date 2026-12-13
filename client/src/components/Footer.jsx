import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="no-print relative z-10 border-t border-white/[0.08] bg-black">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <Logo />
            <p className="font-body max-w-[34ch] text-sm text-[#a1a1aa]">
              Astronomy data, orbital mechanics, and mission planning in one calm workspace.
            </p>
            <p className="font-ui text-xs text-[#6b6b76]">
              Educational tool only. Simulations are simplified and AI replies can be wrong.
            </p>
          </div>

          <div>
            <h3 className="font-ui mb-4 text-sm font-semibold text-[#f5f5f4]">Explore</h3>
            <ul className="space-y-2.5 font-ui text-sm text-[#a1a1aa]">
              <li><Link to="/solar-system" className="hover:text-[#f5f5f4]">Solar System</Link></li>
              <li><Link to="/asteroids" className="hover:text-[#f5f5f4]">Asteroid Intelligence</Link></li>
              <li><Link to="/discoveries" className="hover:text-[#f5f5f4]">Cosmic Discoveries</Link></li>
              <li><Link to="/learn" className="hover:text-[#f5f5f4]">Learn</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-ui mb-4 text-sm font-semibold text-[#f5f5f4]">Workspace</h3>
            <ul className="space-y-2.5 font-ui text-sm text-[#a1a1aa]">
              <li><Link to="/orbit-ai" className="hover:text-[#f5f5f4]">ORBIT AI</Link></li>
              <li><Link to="/missions" className="hover:text-[#f5f5f4]">Mission Control</Link></li>
              <li><Link to="/simulator" className="hover:text-[#f5f5f4]">Orbit Simulator</Link></li>
              <li><Link to="/dashboard" className="hover:text-[#f5f5f4]">Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-ui mb-4 text-sm font-semibold text-[#f5f5f4]">Project</h3>
            <ul className="space-y-2.5 font-ui text-sm text-[#a1a1aa]">
              <li><Link to="/about" className="hover:text-[#f5f5f4]">About CORE</Link></li>
              <li><Link to="/sign-in" className="hover:text-[#f5f5f4]">Sign in</Link></li>
              <li><Link to="/sign-up" className="hover:text-[#f5f5f4]">Create account</Link></li>
            </ul>
            <p className="mt-6 font-ui text-xs text-[#6b6b76]">
              Imagery and telemetry sourced from NASA Open APIs and JPL.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center">
          <p className="font-ui text-xs text-[#6b6b76]">
            CORE Space Learning Platform
          </p>
          <p className="font-ui text-xs text-[#6b6b76]">
            Built for open astronomy education
          </p>
        </div>
      </div>
    </footer>
  );
}
