import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { SOLAR_BODIES } from '../data/solarSystemData';
import PersistentMoon3D from '../components/PersistentMoon3D';

gsap.registerPlugin(ScrollTrigger);

const SHOWCASE_SLUGS = ['mars', 'moon', 'jupiter', 'saturn'];

const SAMPLE_ASTEROIDS = [
  { id: 'sample-1', name: '(2024 YR4)', closeApproachDate: 'Sample Data', estimatedDiameterMaxM: 58, relativeVelocityKms: 13.4, missDistanceLunar: 8.2 },
  { id: 'sample-2', name: '99942 Apophis', closeApproachDate: 'Sample Data', estimatedDiameterMaxM: 370, relativeVelocityKms: 7.4, missDistanceLunar: 19.5 },
  { id: 'sample-3', name: '(2023 DZ2)', closeApproachDate: 'Sample Data', estimatedDiameterMaxM: 72, relativeVelocityKms: 11.2, missDistanceLunar: 4.8 },
  { id: 'sample-4', name: '101955 Bennu', closeApproachDate: 'Sample Data', estimatedDiameterMaxM: 490, relativeVelocityKms: 6.1, missDistanceLunar: 14.1 },
];

const LEARN_PREVIEWS = [
  { title: 'How orbits work', summary: 'Why satellites stay aloft through continuous free-fall.' },
  { title: 'Why Mars is red', summary: 'Iron oxide dust and ancient climate history.' },
  { title: 'What an asteroid is', summary: 'Rocky remnants from the early Solar System.' },
  { title: 'How rockets reach orbit', summary: 'Staging, gravity turns, and horizontal speed.' },
];

export default function Home() {
  const rootRef = useRef(null);
  const [activeBodyIdx, setActiveBodyIdx] = useState(0);
  const [asteroids, setAsteroids] = useState([]);
  const [usingSampleAsteroids, setUsingSampleAsteroids] = useState(false);
  const [apod, setApod] = useState(null);

  const showcaseBodies = SHOWCASE_SLUGS.map((s) => SOLAR_BODIES.find((b) => b.slug === s)).filter(Boolean);
  const activeBody = showcaseBodies[activeBodyIdx] || showcaseBodies[0];

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-core-logo',
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, delay: 0.1, ease: 'power3.out' }
      );

      gsap.utils.toArray('.reveal-section').forEach((sec) => {
        gsap.fromTo(
          sec,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power3.out',
            immediateRender: false,
            scrollTrigger: {
              trigger: sec,
              start: 'top 86%',
              end: 'bottom 14%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );

        const cards = sec.querySelectorAll('.surface-card');
        if (cards.length) {
          gsap.fromTo(
            cards,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              stagger: 0.1,
              ease: 'power3.out',
              immediateRender: false,
              scrollTrigger: {
                trigger: sec,
                start: 'top 82%',
                toggleActions: 'play reverse play reverse',
              },
            }
          );
        }
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch('/asteroids', {}, { retries: 0 })
      .then((res) => {
        if (!active) return;
        if (res?.items?.length) {
          setAsteroids(res.items.slice(0, 4));
          setUsingSampleAsteroids(false);
        } else {
          setAsteroids(SAMPLE_ASTEROIDS);
          setUsingSampleAsteroids(true);
        }
      })
      .catch(() => {
        if (!active) return;
        setAsteroids(SAMPLE_ASTEROIDS);
        setUsingSampleAsteroids(true);
      });

    apiFetch('/apod', {}, { retries: 0 })
      .then((res) => {
        if (active && res?.items?.[0]) setApod(res.items[0]);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  return (
    <div ref={rootRef}>
      {/* Hero Section: ONLY bold CORE text logo layered behind the large bottom-center 3D Moon */}
      <section className="relative flex h-screen min-h-[100svh] items-center justify-center overflow-hidden bg-black">
        <div
          aria-label="CORE"
          className="hero-core-logo pointer-events-none absolute inset-x-0 top-[33vh] z-10 flex translate-y-0 justify-center select-none sm:top-[27vh]"
        >
          <span className="font-logo text-[clamp(3.5rem,17vw,14rem)] leading-none tracking-[0.1em] text-white/90 sm:text-[clamp(8rem,16vw,15rem)] lg:text-[clamp(10rem,16vw,16rem)]">
            CORE
          </span>
        </div>

        {/* 3D Moon ONLY on Home page, centered at bottom, overlapping in front of CORE */}
        <PersistentMoon3D />
      </section>

      {/* Interactive Planet Viewer */}
      <section className="reveal-section relative z-10 border-t border-white/[0.08] bg-black py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <h2 className="font-display text-2xl text-[#f5f5f4] sm:text-3xl">
              Planetary Viewer
            </h2>
            <span className="font-ui text-xs text-[#a1a1aa]">Interactive</span>
          </div>

          <div className="mt-10 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="font-ui text-xs text-[#a1a1aa]">{activeBody.category}</span>
              <h3 className="font-display mt-2 text-3xl text-[#f5f5f4] sm:text-4xl">
                {activeBody.name}
              </h3>
              <p className="font-body mt-4 max-w-[52ch] text-sm text-[#a1a1aa]">
                {activeBody.overview}
              </p>

              <div className="mt-8 grid grid-cols-3 gap-4 border-y border-white/[0.08] py-5">
                <div>
                  <span className="font-ui text-xs text-[#6b6b76]">Diameter</span>
                  <p className="mt-1 font-ui text-lg font-semibold tabular-nums text-[#f5f5f4]">
                    {activeBody.facts.diameter.split(' ')[0]} km
                  </p>
                </div>
                <div>
                  <span className="font-ui text-xs text-[#6b6b76]">Gravity</span>
                  <p className="mt-1 font-ui text-lg font-semibold tabular-nums text-[#f5f5f4]">
                    {activeBody.facts.gravity.split(' ')[0]} m/s²
                  </p>
                </div>
                <div>
                  <span className="font-ui text-xs text-[#6b6b76]">Day Length</span>
                  <p className="mt-1 font-ui text-lg font-semibold tabular-nums text-[#f5f5f4]">
                    {activeBody.facts.dayLength.split('(')[0].trim()}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to={`/solar-system/${activeBody.slug}`}
                  className="liquid-pill-primary inline-flex min-h-[44px] items-center gap-2 px-6 py-2.5 font-ui text-sm font-medium"
                >
                  Open {activeBody.name} profile
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </Link>
              </div>
            </div>

            <div className="flex flex-col items-center lg:col-span-6">
              <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-white/[0.12] p-3 sm:h-80 sm:w-80">
                <img
                  src={activeBody.fallbackImage}
                  alt={activeBody.name}
                  className="h-full w-full rounded-full object-cover"
                />
              </div>

              <div className="mt-6 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Select featured planet">
                {showcaseBodies.map((body, idx) => (
                  <button
                    key={body.slug}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeBodyIdx}
                    onClick={() => setActiveBodyIdx(idx)}
                    className={`min-h-[40px] px-5 py-1.5 font-ui text-xs ${
                      idx === activeBodyIdx
                        ? 'liquid-pill-primary font-medium'
                        : 'liquid-pill text-[#d4d4d8]'
                    }`}
                  >
                    {body.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Asteroids This Week Strip */}
      <section className="reveal-section relative z-10 border-t border-white/[0.08] bg-black py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl text-[#f5f5f4] sm:text-3xl">
                Asteroids this week
              </h2>
              <p className="font-body mt-2 text-sm text-[#a1a1aa]">
                Near-Earth objects passing our planet.{' '}
                {usingSampleAsteroids && (
                  <span className="text-[#d4d4d8]">(Sample data shown while NASA feed is offline)</span>
                )}
              </p>
            </div>
            <Link
              to="/asteroids"
              className="liquid-pill inline-flex items-center gap-1.5 px-5 py-2 font-ui text-sm text-[#f5f5f4]"
            >
              Open Asteroid Intelligence
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {asteroids.map((ast) => (
              <div key={ast.id} className="surface-card rounded-2xl p-5">
                <span className="font-ui text-xs tabular-nums text-[#6b6b76]">
                  {ast.closeApproachDate}
                </span>
                <h3 className="mt-1 font-ui text-base font-semibold text-[#f5f5f4]">
                  {ast.name}
                </h3>
                <dl className="mt-4 space-y-1.5 font-ui text-xs">
                  <div className="flex justify-between">
                    <dt className="text-[#a1a1aa]">Max Diameter</dt>
                    <dd className="tabular-nums text-[#f5f5f4]">{ast.estimatedDiameterMaxM} m</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#a1a1aa]">Velocity</dt>
                    <dd className="tabular-nums text-[#f5f5f4]">{ast.relativeVelocityKms} km/s</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#a1a1aa]">Miss Distance</dt>
                    <dd className="tabular-nums text-[#f5f5f4]">{ast.missDistanceLunar} LD</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial APOD + Learn Articles */}
      <section className="reveal-section relative z-10 border-t border-white/[0.08] bg-black py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                <h2 className="font-display text-2xl text-[#f5f5f4]">Picture of the day</h2>
                <Link to="/discoveries" className="liquid-pill px-4 py-1.5 font-ui text-xs text-[#f5f5f4]">
                  View gallery
                </Link>
              </div>

              {apod ? (
                <div className="surface-card mt-6 overflow-hidden rounded-2xl">
                  {apod.mediaType === 'video' ? (
                    <iframe src={apod.url} title={apod.title} className="h-72 w-full" allowFullScreen />
                  ) : (
                    <img src={apod.url} alt={apod.title} loading="lazy" className="h-72 w-full object-cover" />
                  )}
                  <div className="p-6">
                    <span className="font-ui text-xs tabular-nums text-[#a1a1aa]">{apod.date}</span>
                    <h3 className="font-display mt-1 text-xl text-[#f5f5f4]">{apod.title}</h3>
                    <p className="font-body mt-2 line-clamp-3 text-sm text-[#a1a1aa]">
                      {apod.explanation}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="surface-card mt-6 rounded-2xl p-8">
                  <h3 className="font-display text-xl text-[#f5f5f4]">Cosmic Discoveries</h3>
                  <p className="font-body mt-2 text-sm text-[#a1a1aa]">
                    Browse NASA Astronomy Picture of the Day imagery and ask ORBIT AI to explain each phenomenon.
                  </p>
                  <Link
                    to="/discoveries"
                    className="liquid-pill mt-5 inline-flex min-h-[40px] items-center gap-2 px-5 py-2 font-ui text-sm text-[#f5f5f4]"
                  >
                    Open Discoveries
                  </Link>
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                <h2 className="font-display text-2xl text-[#f5f5f4]">Learn</h2>
                <Link to="/learn" className="liquid-pill px-4 py-1.5 font-ui text-xs text-[#f5f5f4]">
                  All articles
                </Link>
              </div>

              <div className="mt-4 divide-y divide-white/[0.08]">
                {LEARN_PREVIEWS.map((art) => (
                  <Link
                    key={art.title}
                    to="/learn"
                    className="group block py-5 transition-colors"
                  >
                    <h3 className="font-ui text-base font-medium text-[#f5f5f4] group-hover:text-white">
                      {art.title}
                    </h3>
                    <p className="font-body mt-1 text-sm text-[#a1a1aa]">{art.summary}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="reveal-section relative z-10 border-t border-white/[0.08] bg-black py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 text-center sm:px-8 lg:px-12">
          <h2 className="font-display mx-auto max-w-xl text-3xl text-[#f5f5f4] sm:text-4xl">
            Ready to test an orbit?
          </h2>
          <p className="font-body mx-auto mt-4 max-w-[50ch] text-base text-[#a1a1aa]">
            Launch the 2D simulator to experiment with orbital velocity, or plan a virtual mission in Mission Control.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/simulator"
              className="liquid-pill-primary inline-flex min-h-[44px] items-center gap-2 px-6 py-2.5 font-ui text-sm font-medium"
            >
              Open Orbit Simulator
            </Link>
            <Link
              to="/missions"
              className="liquid-pill inline-flex min-h-[44px] items-center px-6 py-2.5 font-ui text-sm text-[#f5f5f4]"
            >
              Open Mission Control
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
