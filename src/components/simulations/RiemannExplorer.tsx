import { useMemo, useState } from 'react';
import { Row, ResetButton, SimNote, useCanvas, themeVar } from './controls';

type Method = 'left' | 'right' | 'midpoint' | 'trapezoid';

const F = (x: number) => 4 - (x * x) / 4;
const EXACT = 32 / 3;
const A = 0;
const B = 4;

function sum(method: Method, n: number): number {
  const dx = (B - A) / n;
  let s = 0;
  for (let i = 0; i < n; i++) {
    const x0 = A + i * dx;
    if (method === 'left') s += F(x0) * dx;
    else if (method === 'right') s += F(x0 + dx) * dx;
    else if (method === 'midpoint') s += F(x0 + dx / 2) * dx;
    else s += ((F(x0) + F(x0 + dx)) / 2) * dx;
  }
  return s;
}

export default function RiemannExplorer() {
  const [n, setN] = useState(8);
  const [method, setMethod] = useState<Method>('left');
  const approx = useMemo(() => sum(method, n), [method, n]);
  const err = approx - EXACT;
  const errPct = (err / EXACT) * 100;

  const ref = useCanvas(
    (ctx, w, h) => {
      const ink = themeVar('--ink');
      const faint = themeVar('--faint');
      const line = themeVar('--line');
      const panel = themeVar('--panel');
      const padL = 34, padR = 12, padT = 14, padB = 26;
      const pw = w - padL - padR, ph = h - padT - padB;
      const X = (x: number) => padL + ((x - A) / (B - A)) * pw;
      const Y = (y: number) => padT + (1 - y / 4.4) * ph;

      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = line;
      ctx.lineWidth = 1;
      // axes
      ctx.beginPath();
      ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph);
      ctx.lineTo(padL + pw, padT + ph);
      ctx.stroke();
      // y grid + labels
      ctx.fillStyle = faint;
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      for (const y of [1, 2, 3, 4]) {
        ctx.strokeStyle = line;
        ctx.beginPath(); ctx.moveTo(padL, Y(y)); ctx.lineTo(padL + pw, Y(y)); ctx.stroke();
        ctx.fillText(String(y), padL - 6, Y(y) + 3);
      }
      ctx.textAlign = 'center';
      for (const x of [1, 2, 3]) ctx.fillText(String(x), X(x), padT + ph + 15);
      ctx.fillText('x', padL + pw - 4, padT + ph + 15);

      const dx = (B - A) / n;
      // rectangles / trapezoids
      ctx.fillStyle = ink === '#282828' ? 'rgba(40,40,40,0.12)' : 'rgba(242,242,240,0.12)';
      ctx.strokeStyle = ink;
      for (let i = 0; i < n; i++) {
        const x0 = A + i * dx;
        if (method === 'trapezoid') {
          ctx.beginPath();
          ctx.moveTo(X(x0), Y(0));
          ctx.lineTo(X(x0), Y(F(x0)));
          ctx.lineTo(X(x0 + dx), Y(F(x0 + dx)));
          ctx.lineTo(X(x0 + dx), Y(0));
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else {
          const xs = method === 'left' ? x0 : method === 'right' ? x0 + dx : x0 + dx / 2;
          const fx = F(xs);
          ctx.fillRect(X(x0), Y(fx), X(x0 + dx) - X(x0), Y(0) - Y(fx));
          ctx.strokeRect(X(x0), Y(fx), X(x0 + dx) - X(x0), Y(0) - Y(fx));
        }
      }
      // curve on top
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const x = A + ((B - A) * i) / 100;
        if (i === 0) ctx.moveTo(X(x), Y(F(x)));
        else ctx.lineTo(X(x), Y(F(x)));
      }
      ctx.stroke();
      void panel;
    },
    [n, method]
  );

  const summary = `${method} sum with ${n} subintervals: ${approx.toFixed(4)}. Exact integral: ${EXACT.toFixed(4)}. Error: ${err >= 0 ? '+' : ''}${err.toFixed(4)} (${errPct >= 0 ? '+' : ''}${errPct.toFixed(2)} percent).`;

  return (
    <div>
      <Row label="Method" value={method}>
        <select value={method} onChange={(e) => setMethod(e.target.value as Method)} className="bg-paper text-ink border border-line px-2 py-1 text-sm cursor-pointer">
          <option value="left">Left</option>
          <option value="right">Right</option>
          <option value="midpoint">Midpoint</option>
          <option value="trapezoid">Trapezoidal</option>
        </select>
      </Row>
      <Row label="Subintervals n" value={String(n)}>
        <input type="range" min={2} max={128} value={n} onChange={(e) => setN(Number(e.target.value))} className="w-full accent-current" aria-label="Number of subintervals" />
      </Row>
      <div className="border border-line mt-2">
        <canvas ref={ref} data-height="300" className="block" aria-hidden="true" />
      </div>
      <p className="sr-only" aria-live="polite">{summary}</p>
      <div className="grid sm:grid-cols-3 gap-px bg-line border border-line mt-4 text-center">
        <div className="bg-paper px-3 py-2.5"><p className="kicker mb-0.5">Sum</p><p className="font-mono text-lg">{approx.toFixed(4)}</p></div>
        <div className="bg-paper px-3 py-2.5"><p className="kicker mb-0.5">Exact ∫</p><p className="font-mono text-lg">{EXACT.toFixed(4)}</p></div>
        <div className="bg-paper px-3 py-2.5"><p className="kicker mb-0.5">Error</p><p className="font-mono text-lg">{err >= 0 ? '+' : ''}{err.toFixed(4)}</p></div>
      </div>
      <SimNote>
        For this decreasing curve, a left sum overestimates and a right sum underestimates — check the sign of the error as you switch methods. Watch how the trapezoidal error collapses when the two biases cancel.
      </SimNote>
      <div className="mt-3"><ResetButton onClick={() => { setN(8); setMethod('left'); }} /></div>
    </div>
  );
}
