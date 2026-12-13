import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Award, LogOut, Rocket, Star, Trash2 } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuthStore } from '../store/useAuthStore';

export default function Dashboard() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [missions, setMissions] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await apiFetch('/dashboard');
        if (!active) return;
        setMissions(data.missions || []);
        setFavorites(data.favorites || []);
        const visited = JSON.parse(localStorage.getItem('core_visited_planets') || '[]');
        const allBadges = new Set(data.user?.badges || []);
        if (visited.length >= 8) {
          allBadges.add('Visited Every Planet');
        }
        setBadges(Array.from(allBadges));
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  async function handleRemoveFavorite(id) {
    try {
      await apiFetch(`/favorites/${id}`, { method: 'DELETE' });
      setFavorites((prev) => prev.filter((f) => f._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl text-[#f5f5f4] sm:text-4xl">
            {user?.name || 'Explorer'} Dashboard
          </h1>
          <p className="font-body mt-2 text-sm text-[#a1a1aa]">
            Your saved virtual missions, bookmarked NASA discoveries, and earned badges.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/missions"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md liquid-pill-primary px-4 py-2 font-ui text-sm font-medium hover:bg-[#d4d4d8]"
          >
            <Rocket className="h-4 w-4" strokeWidth={1.5} />
            Open Mission Control
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[44px] items-center gap-2 liquid-pill px-4 py-2 font-ui text-sm text-[#f5f5f4] hover:border-white/[0.24]"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.5} />
            Sign out
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-6 rounded-md border border-[#f5f5f4]/40 bg-[#f5f5f4]/10 p-4 font-ui text-sm text-[#d4d4d8]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="surface-card h-36 animate-pulse rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="mt-10 space-y-12">
          {/* Badges */}
          <div>
            <h2 className="font-display text-xl text-[#f5f5f4]">Achievements</h2>
            {badges.length === 0 ? (
              <p className="mt-3 font-body text-sm text-[#a1a1aa]">
                Create a mission or explore all 8 planets to unlock badges.
              </p>
            ) : (
              <div className="mt-4 flex flex-wrap gap-3">
                {badges.map((badge) => (
                  <div
                    key={badge}
                    className="inline-flex items-center gap-2 rounded-md border border-[#f5f5f4]/30 bg-[#0d0d10] px-3.5 py-2 font-ui text-sm text-[#f5f5f4]"
                  >
                    <Award className="h-4 w-4 text-[#f5f5f4]" strokeWidth={1.5} />
                    <span>{badge}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Saved Missions */}
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl text-[#f5f5f4]">Saved missions</h2>
              <Link to="/missions" className="font-ui text-sm text-[#f5f5f4] hover:text-[#d4d4d8]">
                Manage all
              </Link>
            </div>
            {missions.length === 0 ? (
              <div className="surface-card mt-4 rounded-lg p-6">
                <p className="font-body text-sm text-[#a1a1aa]">
                  No missions saved yet. Start by planning a virtual flyby or orbiter in Mission Control.
                </p>
                <Link
                  to="/missions"
                  className="mt-4 inline-flex min-h-[40px] items-center liquid-pill px-4 py-2 font-ui text-sm text-[#f5f5f4] hover:border-[#f5f5f4]"
                >
                  Create your first mission
                </Link>
              </div>
            ) : (
              <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {missions.map((m) => (
                  <Link
                    key={m._id}
                    to="/missions"
                    className="surface-card group rounded-lg p-5 transition-colors hover:border-[#f5f5f4]/50"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-ui text-xs text-[#d4d4d8]">{m.destination?.name}</span>
                      <span className="font-ui text-xs text-[#6b6b76]">{m.status}</span>
                    </div>
                    <h3 className="mt-2 font-ui text-base font-semibold text-[#f5f5f4] group-hover:text-[#f5f5f4]">
                      {m.name}
                    </h3>
                    <p className="mt-1 font-body line-clamp-2 text-sm text-[#a1a1aa]">
                      {m.objective}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Favourite Discoveries */}
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl text-[#f5f5f4]">Favourite discoveries</h2>
              <Link to="/discoveries" className="font-ui text-sm text-[#f5f5f4] hover:text-[#d4d4d8]">
                Browse APOD
              </Link>
            </div>
            {favorites.length === 0 ? (
              <div className="surface-card mt-4 rounded-lg p-6">
                <p className="font-body text-sm text-[#a1a1aa]">
                  No favourites saved yet. Save astronomy pictures from Cosmic Discoveries.
                </p>
              </div>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {favorites.map((fav) => (
                  <div key={fav._id} className="surface-card overflow-hidden rounded-lg">
                    {fav.imageUrl && (
                      <img
                        src={fav.imageUrl}
                        alt={fav.title}
                        loading="lazy"
                        className="h-44 w-full object-cover"
                      />
                    )}
                    <div className="flex items-start justify-between gap-3 p-4">
                      <div>
                        <span className="inline-flex items-center gap-1 font-ui text-xs text-[#d4d4d8]">
                          <Star className="h-3 w-3" strokeWidth={1.5} />
                          {fav.kind}
                        </span>
                        <h3 className="mt-1 font-ui text-sm font-medium text-[#f5f5f4]">
                          {fav.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveFavorite(fav._id)}
                        aria-label={`Remove ${fav.title} from favourites`}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/[0.08] text-[#a1a1aa] hover:border-[#f5f5f4] hover:text-[#f5f5f4]"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
