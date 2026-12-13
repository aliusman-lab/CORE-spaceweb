import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MessageSquare, Rocket } from 'lucide-react';
import { getBodyBySlug } from '../data/solarSystemData';
import { apiFetch } from '../lib/api';

const FACT_LABELS = [
  ['type', 'Classification'],
  ['diameter', 'Diameter'],
  ['distanceFromSun', 'Distance from Sun'],
  ['gravity', 'Surface Gravity'],
  ['dayLength', 'Day Length'],
  ['yearLength', 'Orbital Period'],
  ['atmosphere', 'Atmosphere'],
  ['moons', 'Known Moons'],
];

export default function PlanetDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const body = getBodyBySlug(slug);
  const [gallery, setGallery] = useState([]);

  useEffect(() => {
    if (!body) return;
    const visited = new Set(JSON.parse(localStorage.getItem('core_visited_planets') || '[]'));
    visited.add(body.slug);
    localStorage.setItem('core_visited_planets', JSON.stringify(Array.from(visited)));

    let active = true;
    apiFetch(`/images?q=${encodeURIComponent(body.nasaQuery)}`, {}, { retries: 0 })
      .then((res) => {
        if (active && res?.items?.length) {
          setGallery(res.items.slice(0, 4));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [body]);

  if (!body) {
    return (
      <section className="mx-auto max-w-[1440px] px-4 py-20 sm:px-8 lg:px-12">
        <div className="surface-card max-w-lg rounded-lg p-8">
          <h1 className="font-display text-2xl text-[#f5f5f4]">Body not found</h1>
          <p className="font-body mt-2 text-sm text-[#a1a1aa]">
            We could not find a Solar System profile for "{slug}".
          </p>
          <Link
            to="/solar-system"
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-md liquid-pill-primary px-4 py-2 font-ui text-sm font-medium"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            Back to Solar System
          </Link>
        </div>
      </section>
    );
  }

  const destType = body.slug === 'moon' ? 'moon' : 'planet';

  function handleAskAi() {
    navigate('/orbit-ai', {
      state: {
        prompt: `Why is exploring or landing on ${body.name} challenging, and what makes it unique?`,
        context: `${body.name} (${body.category}): ${body.overview} Gravity: ${body.facts.gravity}. Atmosphere: ${body.facts.atmosphere}.`,
      },
    });
  }

  function handlePlanMission() {
    navigate('/missions', {
      state: {
        destinationName: body.name,
        destinationType: destType,
        refId: body.slug,
      },
    });
  }

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
      <Link
        to="/solar-system"
        className="inline-flex min-h-[40px] items-center gap-2 font-ui text-sm text-[#a1a1aa] hover:text-[#f5f5f4]"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        All celestial bodies
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        {/* Left column: Photo + Actions */}
        <div className="lg:col-span-5">
          <div className="surface-card overflow-hidden rounded-lg">
            <img
              src={gallery[0]?.imageUrl || body.fallbackImage}
              alt={`${body.name} NASA photograph`}
              className="h-80 w-full object-cover sm:h-96"
            />
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleAskAi}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md liquid-pill-primary px-4 py-2.5 font-ui text-sm font-medium hover:bg-[#d4d4d8]"
            >
              <MessageSquare className="h-4 w-4" strokeWidth={1.5} />
              Ask ORBIT AI
            </button>
            <button
              type="button"
              onClick={handlePlanMission}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 liquid-pill px-4 py-2.5 font-ui text-sm text-[#f5f5f4] hover:border-[#f5f5f4]"
            >
              <Rocket className="h-4 w-4 text-[#f5f5f4]" strokeWidth={1.5} />
              Plan a mission here
            </button>
          </div>
        </div>

        {/* Right column: Title, Overview, Facts */}
        <div className="lg:col-span-7">
          <span className="font-ui text-xs text-[#d4d4d8]">{body.category}</span>
          <h1 className="font-display mt-1 text-4xl text-[#f5f5f4] sm:text-5xl">
            {body.name}
          </h1>
          <p className="font-body mt-4 max-w-[65ch] text-base text-[#f5f5f4]/90">
            {body.overview}
          </p>

          <div className="mt-8 border-t border-white/[0.08] pt-6">
            <h2 className="font-display text-xl text-[#f5f5f4]">Key facts</h2>
            <dl className="mt-4 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {FACT_LABELS.map(([key, label]) => (
                <div key={key} className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
                  <dt className="font-ui text-sm text-[#a1a1aa]">{label}</dt>
                  <dd className="font-ui text-sm tabular-nums text-[#f5f5f4] sm:col-span-2">
                    {body.facts[key]}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* Did You Know + Missions */}
      <div className="mt-14 grid gap-8 border-t border-white/[0.08] pt-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="font-display text-2xl text-[#f5f5f4]">Did you know</h2>
          <ul className="mt-4 space-y-3">
            {body.didYouKnow.map((line) => (
              <li
                key={line}
                className="surface-card rounded-lg px-5 py-4 font-body text-sm text-[#f5f5f4]/90"
              >
                {line}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5">
          <h2 className="font-display text-2xl text-[#f5f5f4]">Missions that visited</h2>
          <ul className="mt-4 space-y-2.5">
            {body.missions.map((mission) => (
              <li
                key={mission}
                className="flex items-center justify-between border-b border-white/[0.08] py-3 font-ui text-sm text-[#f5f5f4]"
              >
                <span>{mission}</span>
                <span className="text-xs text-[#6b6b76]">NASA / International</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {gallery.length > 1 && (
        <div className="mt-14 border-t border-white/[0.08] pt-10">
          <h2 className="font-display text-2xl text-[#f5f5f4]">NASA archive imagery</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {gallery.map((item) => (
              <div key={item.nasaId} className="surface-card overflow-hidden rounded-lg">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                  className="h-44 w-full object-cover"
                />
                <p className="p-3 font-ui text-xs text-[#a1a1aa] line-clamp-2">{item.title}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
