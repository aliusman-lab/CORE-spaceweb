import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { Menu, X, User } from 'lucide-react';
import Logo from './Logo';
import { useAuthStore } from '../store/useAuthStore';
import { useUiStore } from '../store/useUiStore';

const ALL_NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/solar-system', label: 'Solar System' },
  { to: '/asteroids', label: 'Asteroids' },
  { to: '/orbit-ai', label: 'ORBIT AI' },
  { to: '/missions', label: 'Mission Control' },
  { to: '/simulator', label: 'Orbit Simulator' },
  { to: '/discoveries', label: 'Discoveries' },
  { to: '/learn', label: 'Learn' },
  { to: '/about', label: 'About' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const drawerRef = useRef(null);
  const { pathname } = useLocation();
  const user = useAuthStore((s) => s.user);
  const serverWaking = useAuthStore((s) => s.serverWaking);
  const setLenisPaused = useUiStore((s) => s.setLenisPaused);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setLenisPaused(false);
  }, [pathname, setLenisPaused]);

  useEffect(() => {
    setLenisPaused(menuOpen);
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, setLenisPaused]);

  useEffect(() => {
    if (!menuOpen || !drawerRef.current) return undefined;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        drawerRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.3, ease: 'power2.out' }
      );
      gsap.from('.fs-nav-item', {
        y: 24,
        opacity: 0,
        duration: 0.45,
        stagger: 0.04,
        ease: 'power3.out',
      });
    }, drawerRef);

    return () => ctx.revert();
  }, [menuOpen]);

  return (
    <>
      <header className="no-print fixed inset-x-0 top-4 z-50 mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        {serverWaking && (
          <div
            role="status"
            className="liquid-glass mb-2 rounded-full px-4 py-1.5 text-center font-ui text-xs text-[#f5f5f4]"
          >
            Waking up the server (free tier cold start). Retrying automatically...
          </div>
        )}

        <div
          style={{ border: 'none' }}
          className={`flex h-14 items-center justify-between rounded-full px-5 transition-all duration-300 sm:px-6 ${
            scrolled ? 'liquid-glass' : 'bg-transparent shadow-none'
          }`}
        >
          <Logo />

          <div className="flex items-center gap-2.5">
            {user ? (
              <Link
                to="/dashboard"
                className="liquid-pill inline-flex min-h-[40px] items-center gap-2 px-4 py-1.5 font-ui text-sm text-[#f5f5f4]"
              >
                <User className="h-4 w-4 text-[#f5f5f4]" strokeWidth={1.5} />
                <span className="max-w-[110px] truncate">{user.name}</span>
              </Link>
            ) : (
              <Link
                to="/sign-in"
                className="liquid-pill-primary inline-flex min-h-[40px] items-center px-5 py-1.5 font-ui text-sm font-medium"
              >
                Sign in
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="fullscreen-nav-drawer"
              aria-label="Open navigation menu"
              className="liquid-pill inline-flex h-10 w-10 items-center justify-center text-[#f5f5f4]"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Animated Navigation Menu */}
      {menuOpen && (
        <div
          ref={drawerRef}
          id="fullscreen-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Full screen navigation"
          className="no-print fixed inset-0 z-[60] flex flex-col justify-between bg-black/95 px-6 py-8 backdrop-blur-xl sm:px-12"
        >
          <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between">
            <Logo />
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation menu"
              className="liquid-pill inline-flex h-11 w-11 items-center justify-center text-[#f5f5f4]"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          <nav
            aria-label="Main navigation"
            className="mx-auto flex w-full max-w-[1440px] flex-col gap-1 sm:gap-2"
          >
            {ALL_NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `fs-nav-item font-display inline-block w-fit py-1 text-2xl transition-colors sm:text-4xl lg:text-5xl ${
                    isActive ? 'text-white' : 'text-[#71717a] hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between border-t border-white/[0.08] pt-6 font-ui text-xs text-[#6b6b76]">
            <span>CORE Space Exploration</span>
            <span>Press Esc to close</span>
          </div>
        </div>
      )}
    </>
  );
}
