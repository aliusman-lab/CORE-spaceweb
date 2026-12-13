import { useEffect, useState } from 'react';
import Logo from './Logo';

export default function PageLoader() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return !sessionStorage.getItem('core_loader_seen');
  });

  useEffect(() => {
    if (!visible) return;
    sessionStorage.setItem('core_loader_seen', '1');
    const timer = setTimeout(() => setVisible(false), 750);
    return () => clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black transition-opacity duration-300"
    >
      <Logo linkTo={null} className="scale-125" />
      <div className="mt-6 h-[2px] w-40 overflow-hidden bg-white/15">
        <div className="h-full w-full origin-left animate-[loaderBar_0.7s_cubic-bezier(0.22,1,0.36,1)_forwards] bg-white" />
      </div>
      <style>{`
        @keyframes loaderBar {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
      `}</style>
    </div>
  );
}
