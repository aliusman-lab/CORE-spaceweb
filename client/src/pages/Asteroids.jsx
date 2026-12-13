import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Info, Search, X } from 'lucide-react';
import { apiFetch } from '../lib/api';

function todayIso(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return d.toISOString().slice(0, 10);
}

export default function Asteroids() {
  const [start, setStart] = useState(() => todayIso(0));
  const [end, setEnd] = useState(() => todayIso(6));
  const [items, setItems] = useState([]);
  const [stale, setStale] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [hazardousOnly, setHazardousOnly] = useState(false);
  const [selected, setSelected] = useState(null);

  async function loadAsteroids() {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch(`/asteroids?start=${start}&end=${end}`);
      setItems(data.items || []);
      setStale(Boolean(data.stale));
      if (data.items?.length && !selected) {
        setSelected(data.items[0]);
      }
    } catch (err) {
      setError(err.message || 'Unable to load asteroid data from NASA.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAsteroids();
  }, [start, end]);

  const filtered = useMemo(() => {
    const list = items.filter((a) => {
      if (hazardousOnly && !a.isPotentiallyHazardous) return false;
      if (search && !a.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'size') return b.estimatedDiameterMaxM - a.estimatedDiameterMaxM;
      if (sortBy === 'speed') return b.relativeVelocityKms - a.relativeVelocityKms;
      if (sortBy === 'distance') return a.missDistanceKm - b.missDistanceKm;
      return a.closeApproachDate.localeCompare(b.closeApproachDate);
    });
  }, [items, hazardousOnly, search, sortBy]);

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="border-b border-white/[0.08] pb-8">
        <h1 className="font-display text-3xl text-[#f5f5f4] sm:text-5xl">
          Asteroid Intelligence
        </h1>
        <p className="font-body mt-3 max-w-[65ch] text-base text-[#a1a1aa]">
          Near-Earth objects tracked by NASA NeoWs. Inspect approach dates, estimated diameters, speeds, and miss distances.
        </p>

        <div className="mt-5 flex items-start gap-3 rounded-md border border-white/[0.1] bg-[#070709] px-4 py-3">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#f5f5f4]" strokeWidth={1.5} />
          <p className="font-ui text-xs text-[#a1a1aa]">
            <strong className="text-[#f5f5f4]">A close approach is not a collision course.</strong>{' '}
            "Potentially Hazardous" is a standard NASA catalog label for asteroids larger than ~140 m whose orbits pass within 7.5 million km of Earth’s orbit—not a prediction of impact.
          </p>
        </div>

        {/* Filters */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b6b76]"
              strokeWidth={1.5}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search asteroid name..."
              aria-label="Search asteroids"
              className="min-h-[44px] w-full liquid-pill pl-10 pr-4 font-ui text-sm text-[#f5f5f4] placeholder:text-[#6b6b76] focus:border-[#f5f5f4] focus:outline-none"
            />
          </div>

          <input
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            aria-label="Start date"
            className="min-h-[44px] liquid-pill px-3 font-ui text-sm text-[#f5f5f4] focus:border-[#f5f5f4] focus:outline-none"
          />

          <input
            type="date"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            aria-label="End date"
            className="min-h-[44px] liquid-pill px-3 font-ui text-sm text-[#f5f5f4] focus:border-[#f5f5f4] focus:outline-none"
          />

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort asteroids"
            className="min-h-[44px] liquid-pill px-3 font-ui text-sm text-[#f5f5f4] focus:border-[#f5f5f4] focus:outline-none"
          >
            <option value="date">Sort: Approach Date</option>
            <option value="distance">Sort: Closest Distance</option>
            <option value="size">Sort: Largest Size</option>
            <option value="speed">Sort: Fastest Speed</option>
          </select>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 font-ui text-sm text-[#a1a1aa]">
            <input
              type="checkbox"
              checked={hazardousOnly}
              onChange={(e) => setHazardousOnly(e.target.checked)}
              className="h-4 w-4 accent-white"
            />
            Show potentially hazardous only
          </label>

          {stale && (
            <span className="font-ui text-xs text-[#d4d4d8]">
              Showing cached NASA data (live feed temporarily unavailable).
            </span>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-8 rounded-md border border-[#f5f5f4]/40 bg-[#f5f5f4]/10 p-5">
          <p className="font-ui text-sm text-[#d4d4d8]">{error}</p>
          <button
            type="button"
            onClick={loadAsteroids}
            className="mt-3 min-h-[40px] liquid-pill-primary px-4 py-1.5 font-ui text-xs font-medium text-black"
          >
            Retry NASA feed
          </button>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Table */}
        <div className="lg:col-span-7">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="surface-card h-14 animate-pulse rounded-md" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="surface-card rounded-lg p-8 text-center">
              <p className="font-body text-sm text-[#a1a1aa]">
                No asteroids match your current filters. Try widening the date range or clearing the search.
              </p>
            </div>
          ) : (
            <div className="surface-card overflow-x-auto rounded-lg">
              <table className="w-full text-left font-ui text-sm">
                <thead className="border-b border-white/[0.08] bg-[#070709] text-xs text-[#a1a1aa]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Max Size</th>
                    <th className="px-4 py-3 font-medium">Speed</th>
                    <th className="px-4 py-3 font-medium">Miss Distance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filtered.map((ast) => {
                    const isActive = selected?.id === ast.id;
                    return (
                      <tr
                        key={ast.id}
                        onClick={() => setSelected(ast)}
                        className={`cursor-pointer transition-colors ${
                          isActive ? 'bg-[#f5f5f4]/10' : 'hover:bg-white/[0.03]'
                        }`}
                      >
                        <td className="px-4 py-3 font-medium text-[#f5f5f4]">
                          <div className="flex items-center gap-2">
                            <span>{ast.name}</span>
                            {ast.isPotentiallyHazardous && (
                              <span className="rounded border border-[#f5f5f4]/40 px-1.5 py-0.5 text-[10px] text-[#d4d4d8]">
                                PHA
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 tabular-nums text-[#a1a1aa]">
                          {ast.closeApproachDate}
                        </td>
                        <td className="px-4 py-3 tabular-nums text-[#f5f5f4]">
                          {ast.estimatedDiameterMaxM} m
                        </td>
                        <td className="px-4 py-3 tabular-nums text-[#a1a1aa]">
                          {ast.relativeVelocityKms} km/s
                        </td>
                        <td className="px-4 py-3 tabular-nums text-[#f5f5f4]">
                          {ast.missDistanceLunar} LD
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Detail Panel + 2D Distance Visual */}
        <div className="lg:col-span-5">
          {selected ? (
            <div className="surface-card sticky top-24 rounded-lg p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-ui text-xs text-[#d4d4d8]">
                    {selected.isPotentiallyHazardous ? 'Potentially Hazardous Catalog' : 'Near-Earth Object'}
                  </span>
                  <h2 className="font-display mt-1 text-2xl text-[#f5f5f4]">{selected.name}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close detail"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/[0.08] text-[#a1a1aa] hover:text-[#f5f5f4] lg:hidden"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>

              <dl className="mt-6 divide-y divide-white/[0.08] border-y border-white/[0.08] font-ui text-sm">
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#a1a1aa]">Close Approach</dt>
                  <dd className="tabular-nums text-[#f5f5f4]">{selected.closeApproachDate}</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#a1a1aa]">Estimated Diameter</dt>
                  <dd className="tabular-nums text-[#f5f5f4]">
                    {selected.estimatedDiameterMinM}–{selected.estimatedDiameterMaxM} m
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#a1a1aa]">Relative Velocity</dt>
                  <dd className="tabular-nums text-[#f5f5f4]">
                    {selected.relativeVelocityKms} km/s ({selected.relativeVelocityKmh.toLocaleString()} km/h)
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#a1a1aa]">Miss Distance</dt>
                  <dd className="tabular-nums text-[#f5f5f4]">
                    {selected.missDistanceKm.toLocaleString()} km ({selected.missDistanceLunar} LD)
                  </dd>
                </div>
              </dl>

              {/* Simple 2D Distance Visual */}
              <div className="mt-6 rounded-md border border-white/[0.08] bg-black p-4">
                <p className="font-ui text-xs text-[#a1a1aa]">
                  2D Miss Distance Scale (1 LD = Earth–Moon distance, 384,400 km)
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <div className="flex flex-col items-center">
                    <span className="h-4 w-4 rounded-full border border-[#3b82f6] bg-[#3b82f6]/30" />
                    <span className="mt-1 font-ui text-[10px] text-[#a1a1aa]">Earth</span>
                  </div>
                  <div className="relative h-[2px] flex-1 bg-[#2a2a30]">
                    {/* Moon marker at ~1/maxLD */}
                    <div
                      className="absolute top-1/2 -translate-y-1/2"
                      style={{ left: `${Math.min(85, Math.max(8, (1 / Math.max(selected.missDistanceLunar, 2)) * 85))}%` }}
                    >
                      <span className="block h-2.5 w-2.5 rounded-full bg-[#a1a1aa]" title="Moon (1 LD)" />
                    </div>
                    {/* Asteroid marker */}
                    <div className="absolute right-0 top-1/2 -translate-y-1/2">
                      <span className="block h-3 w-3 rounded-full bg-[#f5f5f4]" title={selected.name} />
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="font-ui text-xs tabular-nums text-[#d4d4d8]">
                      {selected.missDistanceLunar} LD
                    </span>
                    <span className="font-ui text-[10px] text-[#6b6b76]">Asteroid</span>
                  </div>
                </div>
              </div>

              {selected.nasaJplUrl && (
                <a
                  href={selected.nasaJplUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 liquid-pill px-4 py-2 font-ui text-sm text-[#f5f5f4] hover:border-[#f5f5f4]"
                >
                  Open NASA JPL Small-Body Database
                  <ExternalLink className="h-4 w-4" strokeWidth={1.5} />
                </a>
              )}
            </div>
          ) : (
            <div className="surface-card rounded-lg p-6">
              <p className="font-body text-sm text-[#a1a1aa]">
                Select any asteroid from the table to inspect its miss distance and JPL telemetry.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
