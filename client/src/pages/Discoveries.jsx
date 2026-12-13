import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, Heart, MessageSquare, X } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuthStore } from '../store/useAuthStore';
import { useUiStore } from '../store/useUiStore';

export default function Discoveries() {
  const [todayApod, setTodayApod] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [stale, setStale] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeItem, setActiveItem] = useState(null);
  const [favFeedback, setFavFeedback] = useState('');

  const user = useAuthStore((s) => s.user);
  const setLenisPaused = useUiStore((s) => s.setLenisPaused);
  const navigate = useNavigate();

  async function loadDiscoveries() {
    setLoading(true);
    setError('');
    try {
      const [todayRes, galleryRes] = await Promise.all([
        apiFetch('/apod'),
        apiFetch('/apod?count=9'),
      ]);
      setTodayApod(todayRes.items?.[0] || null);
      setGallery(galleryRes.items || []);
      setStale(Boolean(todayRes.stale || galleryRes.stale));
    } catch (err) {
      setError(err.message || 'Unable to load NASA Astronomy Picture of the Day.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDiscoveries();
  }, []);

  useEffect(() => {
    setLenisPaused(Boolean(activeItem));
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActiveItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      setLenisPaused(false);
    };
  }, [activeItem, setLenisPaused]);

  async function handleSaveFavorite(item) {
    if (!user) {
      navigate('/sign-in');
      return;
    }
    setFavFeedback('');
    try {
      await apiFetch('/favorites', {
        method: 'POST',
        body: JSON.stringify({
          kind: 'apod',
          refId: item.date,
          title: item.title,
          imageUrl: item.mediaType === 'image' ? item.url : '',
          meta: { date: item.date, copyright: item.copyright },
        }),
      });
      setFavFeedback('Saved to your Dashboard favourites.');
    } catch (err) {
      setFavFeedback(err.message);
    }
  }

  function handleExplainAi(item) {
    navigate('/orbit-ai', {
      state: {
        prompt: `Explain this NASA discovery in simple terms: "${item.title}"`,
        context: `NASA APOD (${item.date}) — ${item.title}: ${item.explanation}`,
      },
    });
  }

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-8 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl text-[#f5f5f4] sm:text-5xl">
            Cosmic Discoveries
          </h1>
          <p className="font-body mt-3 max-w-[60ch] text-base text-[#a1a1aa]">
            NASA Astronomy Picture of the Day archive. Inspect deep-space imagery, save favourites, or ask ORBIT AI to break down the science.
          </p>
        </div>
        {stale && (
          <span className="font-ui text-xs text-[#d4d4d8]">
            Showing cached NASA APOD data
          </span>
        )}
      </div>

      {error && (
        <div role="alert" className="mt-8 rounded-md border border-[#f5f5f4]/40 bg-[#f5f5f4]/10 p-5">
          <p className="font-ui text-sm text-[#d4d4d8]">{error}</p>
          <button
            type="button"
            onClick={loadDiscoveries}
            className="mt-3 min-h-[40px] liquid-pill-primary px-4 py-1.5 font-ui text-xs font-medium text-black"
          >
            Retry NASA APOD
          </button>
        </div>
      )}

      {loading ? (
        <div className="mt-10 space-y-8">
          <div className="surface-card h-96 animate-pulse rounded-lg" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="surface-card h-64 animate-pulse rounded-lg" />
            ))}
          </div>
        </div>
      ) : (
        <>
          {todayApod && (
            <div className="surface-card mt-10 grid overflow-hidden rounded-lg lg:grid-cols-12">
              <div className="bg-black lg:col-span-7">
                {todayApod.mediaType === 'video' ? (
                  <iframe
                    src={todayApod.url}
                    title={todayApod.title}
                    className="h-80 w-full lg:h-full lg:min-h-[420px]"
                    allowFullScreen
                  />
                ) : (
                  <img
                    src={todayApod.url}
                    alt={todayApod.title}
                    className="h-80 w-full object-cover lg:h-full lg:min-h-[420px]"
                  />
                )}
              </div>
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                <div>
                  <span className="font-ui text-xs tabular-nums text-[#d4d4d8]">
                    Today’s APOD · {todayApod.date}
                  </span>
                  <h2 className="font-display mt-2 text-2xl text-[#f5f5f4]">
                    {todayApod.title}
                  </h2>
                  <p className="font-body mt-4 line-clamp-6 text-sm text-[#a1a1aa]">
                    {todayApod.explanation}
                  </p>
                  <p className="mt-4 font-ui text-xs text-[#6b6b76]">
                    Credit: {todayApod.copyright}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => handleExplainAi(todayApod)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md liquid-pill-primary px-4 py-2 font-ui text-sm font-medium hover:bg-[#d4d4d8]"
                  >
                    <MessageSquare className="h-4 w-4" strokeWidth={1.5} />
                    Explain with ORBIT AI
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveFavorite(todayApod)}
                    className="inline-flex min-h-[44px] items-center gap-2 liquid-pill px-4 py-2 font-ui text-sm text-[#f5f5f4] hover:border-[#f5f5f4]"
                  >
                    <Heart className="h-4 w-4 text-[#f5f5f4]" strokeWidth={1.5} />
                    Save
                  </button>
                </div>
              </div>
            </div>
          )}

          {favFeedback && (
            <p role="status" className="mt-4 font-ui text-sm text-[#d4d4d8]">
              {favFeedback}
            </p>
          )}

          <div className="mt-14">
            <h2 className="font-display text-2xl text-[#f5f5f4]">Archive gallery</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((item) => (
                <button
                  key={`${item.date}-${item.title}`}
                  type="button"
                  onClick={() => {
                    setFavFeedback('');
                    setActiveItem(item);
                  }}
                  className="surface-card group flex flex-col overflow-hidden rounded-lg text-left transition-colors hover:border-[#f5f5f4]/50"
                >
                  <div className="h-52 w-full bg-black">
                    {item.mediaType === 'video' ? (
                      <div className="flex h-full items-center justify-center font-ui text-xs text-[#a1a1aa]">
                        Video entry — click to view
                      </div>
                    ) : (
                      <img
                        src={item.url}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="p-5">
                    <span className="font-ui text-xs tabular-nums text-[#6b6b76]">{item.date}</span>
                    <h3 className="mt-1 font-ui text-base font-medium text-[#f5f5f4] group-hover:text-[#f5f5f4]">
                      {item.title}
                    </h3>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Modal Viewer */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="surface-card max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-ui text-xs tabular-nums text-[#d4d4d8]">
                  {activeItem.date}
                </span>
                <h2 className="font-display mt-1 text-2xl text-[#f5f5f4]">{activeItem.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label="Close viewer"
                className="inline-flex h-10 w-10 items-center justify-center liquid-pill text-[#a1a1aa] hover:text-[#f5f5f4]"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="mt-5 overflow-hidden rounded-md bg-black">
              {activeItem.mediaType === 'video' ? (
                <iframe
                  src={activeItem.url}
                  title={activeItem.title}
                  className="h-80 w-full"
                  allowFullScreen
                />
              ) : (
                <img
                  src={activeItem.hdurl || activeItem.url}
                  alt={activeItem.title}
                  className="max-h-[420px] w-full object-contain"
                />
              )}
            </div>

            <p className="font-body mt-5 text-sm text-[#f5f5f4]/90">{activeItem.explanation}</p>
            <p className="mt-3 font-ui text-xs text-[#6b6b76]">Credit: {activeItem.copyright}</p>

            {favFeedback && (
              <p className="mt-3 font-ui text-sm text-[#d4d4d8]">{favFeedback}</p>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleExplainAi(activeItem)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md liquid-pill-primary px-4 py-2 font-ui text-sm font-medium hover:bg-[#d4d4d8]"
              >
                <MessageSquare className="h-4 w-4" strokeWidth={1.5} />
                Explain with ORBIT AI
              </button>
              <button
                type="button"
                onClick={() => handleSaveFavorite(activeItem)}
                className="inline-flex min-h-[44px] items-center gap-2 liquid-pill px-4 py-2 font-ui text-sm text-[#f5f5f4] hover:border-[#f5f5f4]"
              >
                <Heart className="h-4 w-4 text-[#f5f5f4]" strokeWidth={1.5} />
                Save favourite
              </button>
              <a
                href={activeItem.hdurl || activeItem.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 liquid-pill px-4 py-2 font-ui text-sm text-[#a1a1aa] hover:text-[#f5f5f4]"
              >
                Source
                <ExternalLink className="h-4 w-4" strokeWidth={1.5} />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
