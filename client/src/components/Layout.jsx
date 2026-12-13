import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from './Navbar';
import Footer from './Footer';
import PageLoader from './PageLoader';
import { useUiStore } from '../store/useUiStore';

gsap.registerPlugin(ScrollTrigger);

export default function Layout() {
  const { pathname } = useLocation();
  const lenisRef = useRef(null);
  const mainRef = useRef(null);
  const lenisPaused = useUiStore((s) => s.lenisPaused);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const lenis = new Lenis({
      wrapper: window,
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;
    lenis.on('scroll', () => ScrollTrigger.update());

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!lenisRef.current) return;
    if (lenisPaused) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  }, [lenisPaused]);

  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
    ScrollTrigger.refresh();

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !mainRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        mainRef.current,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: 'power3.out',
          immediateRender: false,
          clearProps: 'transform',
        }
      );
    }, mainRef);

    return () => ctx.revert();
  }, [pathname]);

  return (
    <div className="relative flex min-h-screen flex-col bg-black text-[#f5f5f4]">
      <PageLoader />
      <Navbar />
      <main
        ref={mainRef}
        className={`relative z-10 flex-1 ${
          pathname === '/' || pathname === '/solar-system' ? '' : 'pt-20'
        }`}
      >
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
