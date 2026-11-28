import { useRef, useState } from 'react';
import { Row, ResetButton, SimNote, useCanvas, themeVar } from './controls';

export default function SamplingDist() {
  const [p, setP] = useState(0.5);
  const [n, setN] = useState(100);
  const [samples, setSamples] = useState<number[]>([]);
  const runRef = useRef(0);

  const drawBatch = (count: number) => {
    const batch: number[] = [];
    for (let i = 0; i < count; i++) {
      let yes = 0;
      for (let j = 0; j < n; j++) if (Math.random() < p) yes++;
      batch.push(yes / n);
    }
    setSamples((prev) => [...prev, ...batch]);
  };

  const sd = Math.sqrt((p * (1 - p)) / n);
  const mean = samples.length ? samples.reduce((a, b) => a + b, 0) / samples.length : NaN;
  const varSum = samples.length
    ? samples.reduce((a, b) => a + (b - mean) * (b - mean), 0) / samples.length
    : NaN;
  const obsSd = Math.sqrt(varSum);

  const ref = useCanvas(
    (ctx, w, h) => {
      const ink = themeVar('--ink');
      const faint = themeVar('--faint');
      const line = themeVar('--line');
      const padL = 40, padR = 12, padT = 14, padB = 26;
      const pw = w - padL - padR, ph = h - padT - padB;
      const lo = Math.max(0, p - 4 * sd), hi = Math.min(1, p + 4 * sd);
      const span = Math.max(hi - lo, 0.01);
      const X = (v: number) => padL + ((v - lo) / span) * pw;
      const bins = 31;
      const counts = new Array(bins).fill(0);
      samples.forEach((s) => {
        const b = Math.min(bins - 1, Math.max(0, Math.floor(((s - lo) / span) * bins)));
        counts[b]++;
      });
      const maxC = Math.max(...counts, 1);
      const Y = (c: number) => padT + (1 - c / maxC) * ph;

      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = line;
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = faint;
      ctx.textAlign = 'right';
      ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.lineTo(padL + pw, padT + ph); ctx.stroke();

      // bars
      const bw = pw / bins;
      ctx.fillStyle = ink;
      ctx.globalAlpha = 0.75;
      counts.forEach((c, i) => {
        if (!c) return;
        const bh = ph - (Y(c) - padT);
        ctx.fillRect(padL + i * bw + 1, padT + ph - bh, bw - 2, bh);
      });
      ctx.globalAlpha = 1;

      // normal overlay
      ctx.strokeStyle = faint;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      const norm = (x: number) => Math.exp(-((x - p) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI));
      for (let i = 0; i <= 100; i++) {
        const v = lo + (span * i) / 100;
        const expected = norm(v) * span * samples.length / bins;
        const y = padT + ph - (expected / maxC) * ph;
        if (i === 0) ctx.moveTo(X(v), y);
        else ctx.lineTo(X(v), y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // mean line
      ctx.strokeStyle = ink;
      ctx.beginPath(); ctx.moveTo(X(p), padT); ctx.lineTo(X(p), padT + ph); ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = faint;
      ctx.fillText('true p', X(p), padT + ph + 14);

      ctx.textAlign = 'right';
      ctx.fillText(`${maxC}`, padL - 5, padT + 8);
    },
    [samples, p, n]
  );

  const lcOk = n * p >= 10 && n * (1 - p) >= 10;

  return (
    <div>
      <Row label="True proportion p" value={p.toFixed(2)}>
        <input type="range" min={0.05} max={0.95} step={0.01} value={p} onChange={(e) => { setP(Number(e.target.value)); setSamples([]); }} className="w-full accent-current" aria-label="True population proportion" />
      </Row>
      <Row label="Sample size n" value={String(n)}>
        <input type="range" min={10} max={2000} step={10} value={n} onChange={(e) => { setN(Number(e.target.value)); setSamples([]); }} className="w-full accent-current" aria-label="Sample size" />
      </Row>
      <div className="flex flex-wrap gap-2 my-3">
        <button type="button" onClick={() => drawBatch(100)} className="font-mono uppercase text-[0.68rem] tracking-[0.14em] border border-ink bg-ink text-paper px-3 py-1.5 cursor-pointer hover:opacity-85 transition-opacity">
          Draw 100 samples
        </button>
        <button type="button" onClick={() => drawBatch(1000)} className="font-mono uppercase text-[0.68rem] tracking-[0.14em] border border-line px-3 py-1.5 bg-paper text-ink-soft hover:text-ink hover:border-ink transition-colors cursor-pointer">
          +1000
        </button>
        <ResetButton onClick={() => { setSamples([]); setP(0.5); setN(100); runRef.current++; }} />
      </div>
      <div className="border border-line mt-2">
        <canvas ref={ref} data-height="280" className="block" aria-hidden="true" />
      </div>
      <p className="sr-only" aria-live="polite">
        {samples.length} samples drawn. Observed mean {isNaN(mean) ? '—' : mean.toFixed(3)}, observed standard deviation {isNaN(obsSd) ? '—' : obsSd.toFixed(4)}. Theory: mean {p.toFixed(2)}, standard deviation {sd.toFixed(4)}.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-line border border-line mt-4 text-center">
        <div className="bg-paper px-2 py-2.5"><p className="kicker mb-0.5">Samples</p><p className="font-mono text-lg">{samples.length}</p></div>
        <div className="bg-paper px-2 py-2.5"><p className="kicker mb-0.5">Mean of p̂</p><p className="font-mono text-lg">{isNaN(mean) ? '—' : mean.toFixed(3)}</p></div>
        <div className="bg-paper px-2 py-2.5"><p className="kicker mb-0.5">SD of p̂ (obs.)</p><p className="font-mono text-lg">{isNaN(obsSd) ? '—' : obsSd.toFixed(4)}</p></div>
        <div className="bg-paper px-2 py-2.5"><p className="kicker mb-0.5">SD theory √(p(1−p)/n)</p><p className="font-mono text-lg">{sd.toFixed(4)}</p></div>
      </div>
      <p className={`mt-3 font-mono text-[0.7rem] uppercase tracking-[0.12em] ${lcOk ? 'text-mute' : 'text-ink'}`}>
        Large Counts: np = {(n * p).toFixed(1)}, n(1−p) = {(n * (1 - p)).toFixed(1)} — {lcOk ? 'normal model appropriate' : 'normal model NOT appropriate (need both ≥ 10)'}
      </p>
      <SimNote>
        Quadruple n and draw again: the bell tightens by half. Now set p = 0.05 with n = 50 and watch the distribution skew until the Large Counts check fails — the condition is doing real work, not ritual.
      </SimNote>
    </div>
  );
}
