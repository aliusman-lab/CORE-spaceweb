import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';

const BODIES = {
  earth: {
    name: 'Earth',
    mu: 398600.4, // km^3/s^2
    radiusKm: 6371,
    defaultAlt: 420,
    defaultSpeed: 7.66,
    maxAlt: 8000,
    maxSpeed: 13,
    bodyColor: '#3b82f6',
    ringColor: 'rgba(255,255,255,0.12)',
  },
  moon: {
    name: 'Moon',
    mu: 4902.8,
    radiusKm: 1737.4,
    defaultAlt: 120,
    defaultSpeed: 1.62,
    maxAlt: 3000,
    maxSpeed: 3.5,
    bodyColor: '#a1a1aa',
    ringColor: 'rgba(255,255,255,0.12)',
  },
  mars: {
    name: 'Mars',
    mu: 42828.3,
    radiusKm: 3389.5,
    defaultAlt: 300,
    defaultSpeed: 3.41,
    maxAlt: 6000,
    maxSpeed: 7.0,
    bodyColor: '#f5f5f4',
    ringColor: 'rgba(255,106,26,0.2)',
  },
};

function classifyOrbit(body, altKm, speedKms, angleDeg) {
  const r = body.radiusKm + altKm;
  const v = speedKms;
  const angleRad = (angleDeg * Math.PI) / 180;
  const vr = v * Math.sin(angleRad);
  const vt = v * Math.cos(angleRad);
  const h = r * vt;
  const energy = (v * v) / 2 - body.mu / r;

  if (energy >= 0) {
    return {
      status: 'Escape Trajectory',
      tone: 'text-[#d4d4d8]',
      reason: `Speed (${v.toFixed(2)} km/s) exceeds escape velocity at this altitude, so the spacecraft leaves ${body.name}'s gravity.`,
    };
  }

  const a = -body.mu / (2 * energy);
  const eSq = Math.max(0, 1 + (2 * energy * h * h) / (body.mu * body.mu));
  const e = Math.sqrt(eSq);
  const periapsis = a * (1 - e);

  if (periapsis <= body.radiusKm) {
    return {
      status: 'Impact / Crash',
      tone: 'text-[#f5f5f4]',
      reason: `Periapsis drops below ${body.name}'s surface (${Math.round(periapsis - body.radiusKm)} km), causing impact.`,
    };
  }

  if (e < 0.08 && Math.abs(vr) < 0.4) {
    return {
      status: 'Stable Orbit',
      tone: 'text-[#f5f5f4]',
      reason: `Centrifugal motion balances gravity cleanly (eccentricity ${e.toFixed(2)}), forming a near-circular orbit.`,
    };
  }

  return {
    status: 'Elliptical Orbit',
    tone: 'text-[#f5f5f4]',
    reason: `Spacecraft stays bound to ${body.name} in an oval path (eccentricity ${e.toFixed(2)}) with periapsis ${Math.round(periapsis - body.radiusKm)} km.`,
  };
}

export default function Simulator() {
  const [bodyKey, setBodyKey] = useState('earth');
  const body = BODIES[bodyKey];

  const [altitude, setAltitude] = useState(body.defaultAlt);
  const [speed, setSpeed] = useState(body.defaultSpeed);
  const [angle, setAngle] = useState(0);
  const [running, setRunning] = useState(true);
  const [crashed, setCrashed] = useState(false);

  const canvasRef = useRef(null);
  const simRef = useRef(null);

  function resetSimulation(nextBody = body, nextAlt = altitude, nextSpeed = speed, nextAngle = angle) {
    const r0 = nextBody.radiusKm + nextAlt;
    const rad = (nextAngle * Math.PI) / 180;
    // Start at top (0, r0), moving right (+x) with angle tilt
    simRef.current = {
      x: 0,
      y: -r0,
      vx: nextSpeed * Math.cos(rad),
      vy: -nextSpeed * Math.sin(rad),
      trail: [{ x: 0, y: -r0 }],
      crashed: false,
    };
    setCrashed(false);
  }

  function handleBodyChange(key) {
    const next = BODIES[key];
    setBodyKey(key);
    setAltitude(next.defaultAlt);
    setSpeed(next.defaultSpeed);
    setAngle(0);
    setRunning(true);
    resetSimulation(next, next.defaultAlt, next.defaultSpeed, 0);
  }

  useEffect(() => {
    resetSimulation(body, altitude, speed, angle);
  }, [altitude, speed, angle, bodyKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let animId;

    const renderFrame = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }

      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;

      // Scale so planet + typical orbit fits nicely
      const maxViewKm = body.radiusKm * 3.4;
      const scale = Math.min(w, h) / (2 * maxViewKm);

      // Physics substeps
      const sim = simRef.current;
      if (running && sim && !sim.crashed) {
        const dt = bodyKey === 'moon' ? 18 : 12; // seconds per substep
        for (let i = 0; i < 4; i++) {
          const r2 = sim.x * sim.x + sim.y * sim.y;
          const r = Math.sqrt(r2);
          if (r <= body.radiusKm) {
            sim.crashed = true;
            setCrashed(true);
            setRunning(false);
            break;
          }
          const aMag = -body.mu / (r2 * r);
          sim.vx += aMag * sim.x * dt;
          sim.vy += aMag * sim.y * dt;
          sim.x += sim.vx * dt;
          sim.y += sim.vy * dt;
        }
        if (!sim.crashed) {
          sim.trail.push({ x: sim.x, y: sim.y });
          if (sim.trail.length > 420) sim.trail.shift();
        }
      }

      // Draw background
      ctx.fillStyle = '#0a0a0b';
      ctx.fillRect(0, 0, w, h);

      // Subtle reference rings
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1 * dpr;
      [1.5, 2.2, 3.0].forEach((mult) => {
        ctx.beginPath();
        ctx.arc(cx, cy, body.radiusKm * mult * scale, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Draw central body
      const planetPx = body.radiusKm * scale;
      ctx.beginPath();
      ctx.arc(cx, cy, planetPx, 0, Math.PI * 2);
      ctx.fillStyle = '#16161a';
      ctx.fill();
      ctx.lineWidth = 2 * dpr;
      ctx.strokeStyle = body.bodyColor;
      ctx.stroke();

      // Draw trail
      if (sim && sim.trail.length > 1) {
        ctx.beginPath();
        sim.trail.forEach((pt, idx) => {
          const px = cx + pt.x * scale;
          const py = cy + pt.y * scale;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.strokeStyle = 'rgba(245, 245, 244, 0.75)';
        ctx.lineWidth = 2 * dpr;
        ctx.stroke();

        // Draw spacecraft dot
        const last = sim.trail[sim.trail.length - 1];
        ctx.beginPath();
        ctx.arc(cx + last.x * scale, cy + last.y * scale, 4.5 * dpr, 0, Math.PI * 2);
        ctx.fillStyle = '#f5f5f4';
        ctx.fill();
      }

      animId = requestAnimationFrame(renderFrame);
    };

    animId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animId);
  }, [body, bodyKey, running]);

  const outcome = classifyOrbit(body, altitude, speed, angle);

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="border-b border-white/[0.08] pb-8">
        <h1 className="font-display text-3xl text-[#f5f5f4] sm:text-5xl">
          2D Orbit Simulator
        </h1>
        <p className="font-body mt-3 max-w-[62ch] text-base text-[#a1a1aa]">
          Adjust speed, altitude, and launch angle to see how gravity shapes a spacecraft trajectory around Earth, the Moon, or Mars.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Canvas */}
        <div className="lg:col-span-8">
          <div className="surface-card relative overflow-hidden rounded-lg">
            <canvas
              ref={canvasRef}
              aria-label={`2D orbital simulation around ${body.name}`}
              className="block h-[420px] w-full sm:h-[520px]"
            />
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] bg-[#070709] px-5 py-4">
              <div>
                <span className="font-ui text-xs text-[#6b6b76]">Predicted Trajectory</span>
                <p className={`font-display text-lg ${crashed ? 'text-[#f5f5f4]' : outcome.tone}`}>
                  {crashed ? 'Impact / Crash' : outcome.status}
                </p>
                <p className="font-body mt-0.5 text-xs text-[#a1a1aa]">{outcome.reason}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRunning((r) => !r)}
                  disabled={crashed}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md liquid-pill-primary px-4 py-2 font-ui text-sm font-medium hover:bg-[#d4d4d8] disabled:opacity-40"
                >
                  {running ? <Pause className="h-4 w-4" strokeWidth={1.5} /> : <Play className="h-4 w-4" strokeWidth={1.5} />}
                  {running ? 'Pause' : 'Run'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetSimulation(body, altitude, speed, angle);
                    setRunning(true);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 liquid-pill px-4 py-2 font-ui text-sm text-[#f5f5f4] hover:border-white/[0.24]"
                >
                  <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
                  Reset
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-6 lg:col-span-4">
          <div className="surface-card rounded-lg p-6">
            <h2 className="font-ui text-sm font-semibold text-[#f5f5f4]">Central body</h2>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {Object.entries(BODIES).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleBodyChange(key)}
                  className={`min-h-[40px] rounded-md border font-ui text-sm transition-colors ${
                    bodyKey === key
                      ? 'border-[#f5f5f4] bg-[#f5f5f4] text-black font-medium'
                      : 'border-white/[0.1] bg-black text-[#a1a1aa] hover:text-[#f5f5f4]'
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <div className="flex justify-between font-ui text-sm">
                  <label htmlFor="sim-speed" className="text-[#f5f5f4]">Initial Speed</label>
                  <span className="tabular-nums text-[#d4d4d8]">{speed.toFixed(2)} km/s</span>
                </div>
                <input
                  id="sim-speed"
                  type="range"
                  min={0.5}
                  max={body.maxSpeed}
                  step={0.05}
                  value={speed}
                  onChange={(e) => {
                    setSpeed(Number(e.target.value));
                    setRunning(true);
                  }}
                  className="mt-2 w-full accent-white"
                />
              </div>

              <div>
                <div className="flex justify-between font-ui text-sm">
                  <label htmlFor="sim-alt" className="text-[#f5f5f4]">Altitude</label>
                  <span className="tabular-nums text-[#d4d4d8]">{altitude} km</span>
                </div>
                <input
                  id="sim-alt"
                  type="range"
                  min={50}
                  max={body.maxAlt}
                  step={50}
                  value={altitude}
                  onChange={(e) => {
                    setAltitude(Number(e.target.value));
                    setRunning(true);
                  }}
                  className="mt-2 w-full accent-white"
                />
              </div>

              <div>
                <div className="flex justify-between font-ui text-sm">
                  <label htmlFor="sim-angle" className="text-[#f5f5f4]">Launch Angle</label>
                  <span className="tabular-nums text-[#d4d4d8]">{angle}°</span>
                </div>
                <input
                  id="sim-angle"
                  type="range"
                  min={-35}
                  max={35}
                  step={1}
                  value={angle}
                  onChange={(e) => {
                    setAngle(Number(e.target.value));
                    setRunning(true);
                  }}
                  className="mt-2 w-full accent-white"
                />
              </div>
            </div>
          </div>

          <div className="surface-card rounded-lg p-6">
            <h2 className="font-ui text-sm font-semibold text-[#f5f5f4]">How orbits work</h2>
            <p className="font-body mt-2 text-sm text-[#a1a1aa]">
              An orbit is continuous free-fall. As gravity pulls the spacecraft inward, its sideways velocity carries it forward fast enough that the planet curves away underneath.
            </p>
            <p className="font-ui mt-4 text-xs text-[#6b6b76]">
              Educational note: This 2D simulation uses a simplified two-body gravity model without atmospheric drag or third-body perturbations.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
