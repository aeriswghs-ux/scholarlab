import { useMemo, useState } from 'react';
import { Row, ResetButton, SimNote, useCanvas, themeVar } from './controls';

type Scenario = 'constant' | 'freefall' | 'sled';

const SCENARIOS: Record<
  Scenario,
  { label: string; tmax: number; x: (t: number) => number; v: (t: number) => number; a: (t: number) => number; xMax: number; vMax: number }
> = {
  constant: {
    label: 'Constant velocity (2 m/s)',
    tmax: 5,
    x: (t) => 2 * t,
    v: () => 2,
    a: () => 0,
    xMax: 11,
    vMax: 3,
  },
  freefall: {
    label: 'Free fall from rest (drop from a platform)',
    tmax: 3,
    x: (t) => -4.9 * t * t,
    v: (t) => -9.8 * t,
    a: () => -9.8,
    xMax: 5,
    vMax: 30,
  },
  sled: {
    label: 'Rocket sled (a = 6 − 2t m/s²)',
    tmax: 6.5,
    x: (t) => 3 * t * t - (t * t * t) / 3,
    v: (t) => 6 * t - t * t,
    a: (t) => 6 - 2 * t,
    xMax: 42,
    vMax: 11,
  },
};

export default function KinematicsGrapher() {
  const [scenario, setScenario] = useState<Scenario>('constant');
  const [tPos, setTPos] = useState(2.5);
  const s = SCENARIOS[scenario];
  const t = Math.min(tPos, s.tmax);

  const panels = useMemo(
    () => [
      { label: 'x (m)', fn: s.x, max: s.xMax, min: s.xMax < 0 ? s.xMax : -1, cur: s.x(t) },
      { label: 'v (m/s)', fn: s.v, max: s.vMax, min: -s.vMax, cur: s.v(t) },
      { label: 'a (m/s²)', fn: s.a, max: 10, min: -10, cur: s.a(t) },
    ],
    [s, t]
  );

  const ref = useCanvas(
    (ctx, w, h) => {
      const ink = themeVar('--ink');
      const faint = themeVar('--faint');
      const line = themeVar('--line');
      const padL = 44;
      const panelH = (h - 24) / 3;

      ctx.clearRect(0, 0, w, h);
      ctx.font = '10px "JetBrains Mono", monospace';

      panels.forEach((p, pi) => {
        const top = 8 + pi * (panelH + 4);
        const ph = panelH - 18;
        const X = (tt: number) => padL + (tt / s.tmax) * (w - padL - 10);
        const range = p.max - p.min;
        const Y = (val: number) => top + (1 - (val - p.min) / range) * ph;

        // frame + zero line
        ctx.strokeStyle = line;
        ctx.strokeRect(padL, top, w - padL - 10, ph);
        ctx.strokeStyle = faint;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(padL, Y(0));
        ctx.lineTo(w - 10, Y(0));
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = faint;
        ctx.textAlign = 'right';
        ctx.fillText(p.label, padL - 5, top + 10);
        ctx.fillText(String(p.max), padL - 5, Y(p.max) + 3);
        ctx.fillText(String(Math.max(p.min, -p.max)), padL - 5, Y(Math.max(p.min, -p.max)) + 3);

        // curve
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        for (let i = 0; i <= 200; i++) {
          const tt = (s.tmax * i) / 200;
          const val = Math.max(p.min, Math.min(p.max, p.fn(tt)));
          if (i === 0) ctx.moveTo(X(tt), Y(val));
          else ctx.lineTo(X(tt), Y(val));
        }
        ctx.stroke();

        // current-time dot + stem
        const cx = X(t);
        ctx.strokeStyle = faint;
        ctx.setLineDash([2, 3]);
        ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx, top + ph); ctx.stroke();
        ctx.setLineDash([]);
        const cval = Math.max(p.min, Math.min(p.max, p.cur));
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(cx, Y(cval), 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.textAlign = 'left';
        ctx.fillText(`t = ${t.toFixed(2)} s`, Math.min(cx + 5, w - 90), top + 10);
      });
    },
    [scenario, t, panels]
  );

  return (
    <div>
      <Row label="Scenario" value={s.tmax + ' s window'}>
        <select
          value={scenario}
          onChange={(e) => { setScenario(e.target.value as Scenario); setTPos(2.5); }}
          className="bg-paper text-ink border border-line px-2 py-1 text-sm cursor-pointer w-full"
        >
          {(Object.keys(SCENARIOS) as Scenario[]).map((k) => (
            <option key={k} value={k}>{SCENARIOS[k].label}</option>
          ))}
        </select>
      </Row>
      <Row label={`Time t = ${t.toFixed(2)} s`}>
        <input
          type="range"
          min={0}
          max={s.tmax}
          step={0.05}
          value={t}
          onChange={(e) => setTPos(Number(e.target.value))}
          className="w-full accent-current"
          aria-label="Scrub time"
        />
      </Row>
      <div className="border border-line mt-2">
        <canvas ref={ref} data-height="330" className="block" aria-hidden="true" />
      </div>
      <p className="sr-only" aria-live="polite">
        At t = {t.toFixed(2)} seconds: position {s.x(t).toFixed(2)} meters, velocity {s.v(t).toFixed(2)} meters per second, acceleration {s.a(t).toFixed(2)} meters per second squared.
      </p>
      <div className="grid grid-cols-3 gap-px bg-line border border-line mt-4 text-center">
        {panels.map((p) => (
          <div key={p.label} className="bg-paper px-2 py-2.5">
            <p className="kicker mb-0.5">{p.label}</p>
            <p className="font-mono text-lg">{p.cur.toFixed(2)}</p>
          </div>
        ))}
      </div>
      <SimNote>
        Scrub slowly through the rocket sled: acceleration crosses zero at t = 3 s — that is where velocity peaks, not where it is zero. The velocity zero at t = 6 s comes three seconds later.
      </SimNote>
      <div className="mt-3"><ResetButton onClick={() => { setScenario('constant'); setTPos(2.5); }} /></div>
    </div>
  );
}
