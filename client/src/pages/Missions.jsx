import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { ArrowDown, ArrowUp, FileText, Plus, Printer, Sparkles, Trash2 } from 'lucide-react';
import { apiFetch } from '../lib/api';

const DEFAULT_STAGES = [
  { title: 'Launch', notes: 'Ascent and parking orbit insertion', status: 'planned', order: 0 },
  { title: 'Transfer', notes: 'Interplanetary cruise trajectory', status: 'planned', order: 1 },
  { title: 'Arrival', notes: 'Orbit insertion or approach maneuver', status: 'planned', order: 2 },
  { title: 'Exploration', notes: 'Primary science operations', status: 'planned', order: 3 },
];

export default function Missions() {
  const location = useLocation();
  const [missions, setMissions] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Form state
  const [name, setName] = useState('');
  const [destType, setDestType] = useState(location.state?.destinationType || 'planet');
  const [destName, setDestName] = useState(location.state?.destinationName || 'Mars');
  const [missionType, setMissionType] = useState('orbiter');
  const [objective, setObjective] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('draft');
  const [stages, setStages] = useState(DEFAULT_STAGES);
  const [aiOutline, setAiOutline] = useState('');
  const [aiReport, setAiReport] = useState('');

  async function loadMissions() {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/missions');
      setMissions(data.missions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMissions();
  }, []);

  function resetForm() {
    setSelectedId(null);
    setName('');
    setDestType(location.state?.destinationType || 'planet');
    setDestName(location.state?.destinationName || 'Mars');
    setMissionType('orbiter');
    setObjective('');
    setDescription('');
    setStatus('draft');
    setStages(DEFAULT_STAGES);
    setAiOutline('');
    setAiReport('');
    setNotice('');
  }

  function selectMission(m) {
    setSelectedId(m._id);
    setName(m.name);
    setDestType(m.destination?.type || 'planet');
    setDestName(m.destination?.name || 'Mars');
    setMissionType(m.missionType || 'orbiter');
    setObjective(m.objective || '');
    setDescription(m.description || '');
    setStatus(m.status || 'draft');
    setStages((m.stages || DEFAULT_STAGES).slice().sort((a, b) => a.order - b.order));
    setAiOutline(m.aiOutline || '');
    setAiReport(m.aiReport || '');
    setNotice('');
    setError('');
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');

    const payload = {
      name,
      destination: { type: destType, name: destName, refId: destName.toLowerCase() },
      missionType,
      objective,
      description,
      status,
      stages: stages.map((s, idx) => ({ ...s, order: idx })),
      aiOutline,
      aiReport,
    };

    try {
      if (selectedId) {
        const res = await apiFetch(`/missions/${selectedId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setMissions((prev) => prev.map((m) => (m._id === selectedId ? res.mission : m)));
        setNotice('Mission updated.');
      } else {
        const res = await apiFetch('/missions', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setMissions((prev) => [res.mission, ...prev]);
        setSelectedId(res.mission._id);
        setNotice('Mission created.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setError('');
    try {
      await apiFetch(`/missions/${id}`, { method: 'DELETE' });
      setMissions((prev) => prev.filter((m) => m._id !== id));
      if (selectedId === id) resetForm();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDraftOutline() {
    if (!name || !objective) {
      setError('Enter a mission name and objective before drafting an outline.');
      return;
    }
    setAiBusy(true);
    setError('');
    try {
      const res = await apiFetch('/ai/mission-outline', {
        method: 'POST',
        body: JSON.stringify({
          missionId: selectedId || undefined,
          name,
          destination: { type: destType, name: destName },
          missionType,
          objective,
          description,
        }),
      });
      setAiOutline(res.outline || '');
      setNotice('AI outline drafted.');
    } catch (err) {
      setError(err.message);
    } finally {
      setAiBusy(false);
    }
  }

  async function handleGenerateReport() {
    if (!selectedId) {
      setError('Save the mission first before generating a final report.');
      return;
    }
    setAiBusy(true);
    setError('');
    try {
      const res = await apiFetch(`/ai/mission-report/${selectedId}`, { method: 'POST' });
      setAiReport(res.report || '');
      setNotice('Final mission report generated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setAiBusy(false);
    }
  }

  function moveStage(idx, dir) {
    const target = idx + dir;
    if (target < 0 || target >= stages.length) return;
    const next = [...stages];
    [next[idx], next[target]] = [next[target], next[idx]];
    setStages(next.map((s, i) => ({ ...s, order: i })));
  }

  function addStage() {
    setStages((prev) => [
      ...prev,
      { title: 'Custom Stage', notes: '', status: 'planned', order: prev.length },
    ]);
  }

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="no-print flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-8 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl text-[#f5f5f4] sm:text-5xl">Mission Control</h1>
          <p className="font-body mt-2 max-w-[60ch] text-base text-[#a1a1aa]">
            Plan virtual missions to the Moon, Mars, or an asteroid. Organize stages and generate AI outlines or printable reports.
          </p>
        </div>
        <button
          type="button"
          onClick={resetForm}
          className="inline-flex min-h-[44px] items-center gap-2 liquid-pill px-4 py-2 font-ui text-sm text-[#f5f5f4] hover:border-[#f5f5f4]"
        >
          <Plus className="h-4 w-4 text-[#f5f5f4]" strokeWidth={1.5} />
          New mission
        </button>
      </div>

      {error && (
        <div role="alert" className="no-print mt-6 rounded-md border border-[#f5f5f4]/40 bg-[#f5f5f4]/10 p-4 font-ui text-sm text-[#d4d4d8]">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="no-print mt-6 liquid-pill p-4 font-ui text-sm text-[#f5f5f4]">
          {notice}
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Saved Missions List */}
        <aside className="no-print space-y-3 lg:col-span-4">
          <h2 className="font-ui text-sm font-semibold text-[#f5f5f4]">Your missions</h2>
          {loading ? (
            <div className="surface-card h-32 animate-pulse rounded-lg" />
          ) : missions.length === 0 ? (
            <div className="surface-card rounded-lg p-5">
              <p className="font-body text-sm text-[#a1a1aa]">
                No missions yet. Fill out the form to create your first virtual mission.
              </p>
            </div>
          ) : (
            missions.map((m) => (
              <div
                key={m._id}
                className={`surface-card flex items-start justify-between gap-3 rounded-lg p-4 transition-colors ${
                  selectedId === m._id ? 'border-[#f5f5f4]' : 'hover:border-white/[0.2]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => selectMission(m)}
                  className="flex-1 text-left"
                >
                  <span className="font-ui text-xs text-[#d4d4d8]">
                    {m.destination?.name} · {m.missionType}
                  </span>
                  <h3 className="mt-1 font-ui text-sm font-semibold text-[#f5f5f4]">{m.name}</h3>
                  <p className="mt-1 font-ui text-xs text-[#6b6b76]">{m.status}</p>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(m._id)}
                  aria-label={`Delete ${m.name}`}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/[0.08] text-[#a1a1aa] hover:border-[#f5f5f4] hover:text-[#f5f5f4]"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            ))
          )}
        </aside>

        {/* Editor & Report */}
        <div className="space-y-8 lg:col-span-8">
          <form onSubmit={handleSave} className="no-print surface-card space-y-5 rounded-lg p-6">
            <h2 className="font-display text-xl text-[#f5f5f4]">
              {selectedId ? 'Edit mission' : 'Create mission'}
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="m-name" className="block font-ui text-sm text-[#f5f5f4]">
                  Mission name
                </label>
                <input
                  id="m-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ares Pathfinder"
                  className="mt-1.5 min-h-[44px] w-full liquid-pill bg-black px-3.5 font-ui text-sm text-[#f5f5f4] focus:border-[#f5f5f4] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="m-type" className="block font-ui text-sm text-[#f5f5f4]">
                  Mission type
                </label>
                <select
                  id="m-type"
                  value={missionType}
                  onChange={(e) => setMissionType(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full liquid-pill bg-black px-3.5 font-ui text-sm text-[#f5f5f4] focus:border-[#f5f5f4] focus:outline-none"
                >
                  <option value="flyby">Flyby</option>
                  <option value="orbiter">Orbiter</option>
                  <option value="lander">Lander</option>
                  <option value="sample return">Sample Return</option>
                </select>
              </div>

              <div>
                <label htmlFor="m-dest-type" className="block font-ui text-sm text-[#f5f5f4]">
                  Destination category
                </label>
                <select
                  id="m-dest-type"
                  value={destType}
                  onChange={(e) => setDestType(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full liquid-pill bg-black px-3.5 font-ui text-sm text-[#f5f5f4] focus:border-[#f5f5f4] focus:outline-none"
                >
                  <option value="moon">Moon</option>
                  <option value="planet">Planet</option>
                  <option value="asteroid">Asteroid</option>
                </select>
              </div>

              <div>
                <label htmlFor="m-dest-name" className="block font-ui text-sm text-[#f5f5f4]">
                  Destination name
                </label>
                <input
                  id="m-dest-name"
                  required
                  value={destName}
                  onChange={(e) => setDestName(e.target.value)}
                  placeholder="Mars, Moon, Bennu..."
                  className="mt-1.5 min-h-[44px] w-full liquid-pill bg-black px-3.5 font-ui text-sm text-[#f5f5f4] focus:border-[#f5f5f4] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="m-obj" className="block font-ui text-sm text-[#f5f5f4]">
                Primary objective
              </label>
              <input
                id="m-obj"
                required
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                placeholder="Map subsurface water ice near Jezero crater"
                className="mt-1.5 min-h-[44px] w-full liquid-pill bg-black px-3.5 font-ui text-sm text-[#f5f5f4] focus:border-[#f5f5f4] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="m-desc" className="block font-ui text-sm text-[#f5f5f4]">
                Mission notes
              </label>
              <textarea
                id="m-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional constraints, instruments, or orbital notes..."
                className="mt-1.5 w-full liquid-pill bg-black p-3.5 font-ui text-sm text-[#f5f5f4] focus:border-[#f5f5f4] focus:outline-none"
              />
            </div>

            {/* Ordered Stages */}
            <div className="border-t border-white/[0.08] pt-5">
              <div className="flex items-center justify-between">
                <h3 className="font-ui text-sm font-semibold text-[#f5f5f4]">Mission stages</h3>
                <button
                  type="button"
                  onClick={addStage}
                  className="font-ui text-xs text-[#f5f5f4] hover:text-[#d4d4d8]"
                >
                  + Add stage
                </button>
              </div>

              <div className="mt-3 space-y-3">
                {stages.map((stage, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col gap-2 rounded-md border border-white/[0.08] bg-black p-3 sm:flex-row sm:items-center"
                  >
                    <span className="font-ui text-xs tabular-nums text-[#6b6b76]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <input
                      value={stage.title}
                      onChange={(e) => {
                        const next = [...stages];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setStages(next);
                      }}
                      aria-label={`Stage ${idx + 1} title`}
                      className="rounded border border-white/[0.08] bg-[#0d0d10] px-2.5 py-1.5 font-ui text-xs text-[#f5f5f4] sm:w-36"
                    />
                    <input
                      value={stage.notes}
                      onChange={(e) => {
                        const next = [...stages];
                        next[idx] = { ...next[idx], notes: e.target.value };
                        setStages(next);
                      }}
                      placeholder="Stage notes"
                      aria-label={`Stage ${idx + 1} notes`}
                      className="flex-1 rounded border border-white/[0.08] bg-[#0d0d10] px-2.5 py-1.5 font-ui text-xs text-[#a1a1aa]"
                    />
                    <select
                      value={stage.status}
                      onChange={(e) => {
                        const next = [...stages];
                        next[idx] = { ...next[idx], status: e.target.value };
                        setStages(next);
                      }}
                      aria-label={`Stage ${idx + 1} status`}
                      className="rounded border border-white/[0.08] bg-[#0d0d10] px-2 py-1.5 font-ui text-xs text-[#f5f5f4]"
                    >
                      <option value="planned">Planned</option>
                      <option value="in_progress">In progress</option>
                      <option value="completed">Completed</option>
                    </select>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => moveStage(idx, -1)}
                        aria-label="Move stage up"
                        className="inline-flex h-8 w-8 items-center justify-center rounded border border-white/[0.08] text-[#a1a1aa] hover:text-[#f5f5f4]"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveStage(idx, 1)}
                        aria-label="Move stage down"
                        className="inline-flex h-8 w-8 items-center justify-center rounded border border-white/[0.08] text-[#a1a1aa] hover:text-[#f5f5f4]"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] rounded-md liquid-pill-primary px-5 font-ui text-sm font-medium hover:bg-[#d4d4d8] disabled:opacity-50"
              >
                {saving ? 'Saving...' : selectedId ? 'Save changes' : 'Save mission'}
              </button>
              <button
                type="button"
                onClick={handleDraftOutline}
                disabled={aiBusy}
                className="inline-flex min-h-[44px] items-center gap-2 liquid-pill px-4 font-ui text-sm text-[#f5f5f4] hover:border-[#f5f5f4] disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4 text-[#f5f5f4]" strokeWidth={1.5} />
                Draft AI outline
              </button>
              <button
                type="button"
                onClick={handleGenerateReport}
                disabled={aiBusy || !selectedId}
                className="inline-flex min-h-[44px] items-center gap-2 liquid-pill px-4 font-ui text-sm text-[#f5f5f4] hover:border-[#f5f5f4] disabled:opacity-40"
              >
                <FileText className="h-4 w-4 text-[#f5f5f4]" strokeWidth={1.5} />
                Generate final report
              </button>
            </div>
          </form>

          {aiOutline && (
            <div className="no-print surface-card rounded-lg p-6">
              <h3 className="font-display text-lg text-[#f5f5f4]">AI Draft Outline</h3>
              <div className="prose prose-invert prose-sm mt-3 max-w-none">
                <ReactMarkdown>{aiOutline}</ReactMarkdown>
              </div>
            </div>
          )}

          {aiReport && (
            <div className="surface-card rounded-lg p-6 print:border-none print:bg-white print:text-black">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4 print:border-black/20">
                <div>
                  <span className="font-ui text-xs text-[#d4d4d8] print:text-black">
                    CORE Educational Mission Report
                  </span>
                  <h3 className="font-display mt-1 text-2xl text-[#f5f5f4] print:text-black">
                    {name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="no-print inline-flex min-h-[40px] items-center gap-2 liquid-pill px-3.5 py-1.5 font-ui text-xs text-[#f5f5f4] hover:border-[#f5f5f4]"
                >
                  <Printer className="h-4 w-4" strokeWidth={1.5} />
                  Print report
                </button>
              </div>
              <div className="prose prose-invert prose-sm mt-4 max-w-none print:prose-neutral">
                <ReactMarkdown>{aiReport}</ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
