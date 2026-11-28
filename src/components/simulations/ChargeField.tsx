import { useState } from 'react';
import { Row, ResetButton, SimNote, useCanvas, themeVar } from './controls';

const KE = 8.99e9;
const QPOS: [number, number] = [-1.2, 0];
const QPOS2: [number, number] = [1.2, 0];
const VIEW = 3.2; // half-width of view in meters

function fieldAt(x: number, y: number, q1: number, q2: number): [number, number] {
  // q in nC
  let ex = 0, ey = 0;
  for (const [qx, qy, q] of [[...QPOS, q1], [...QPOS2, q2]] as const) {
    const dx = x - qx, dy = y - qy;
    const r2 = dx * dx + dy * dy;
    if (r2 < 0.01) continue;
    const r = Math.sqrt(r2);
    const e = (KE * q * 1e-9) / r2;
    ex += (e * dx) / r;
    ey += (e * dy) / r;
  }
  return [ex, ey];
}

export default function ChargeField() {
  const [q1, setQ1] = useState(3);
  const [q2, setQ2] = useState(-3);
  const [probe, setProbe] = useState<[number, number]>([0, 1.4]);

  const ref = useCanvas(
    (ctx, w, h) => {
      const ink = themeVar('--ink');
      const faint = themeVar('--faint');
      const line = themeVar('--line');
      const minDim = Math.min(w, h);
      const S = (m: number) => (m / (VIEW * 2)) * minDim;
      const X = (x: number) => w / 2 + S(x);
      const Y = (y: number) => h / 2 - S(y);

      ctx.clearRect(0, 0, w, h);

      // grid
      ctx.strokeStyle = line;
      ctx.lineWidth = 0.5;
      for (let gx = -3; gx <= 3; gx++) {
        ctx.beginPath(); ctx.moveTo(X(gx), 0); ctx.lineTo(X(gx), h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, Y(gx)); ctx.lineTo(w, Y(gx)); ctx.stroke();
      }

      // field arrows
      for (let gx = -2.8; gx <= 2.8; gx += 0.47) {
        for (let gy = -2.1; gy <= 2.1; gy += 0.47) {
          const [ex, ey] = fieldAt(gx, gy, q1, q2);
          const mag = Math.hypot(ex, ey);
          if (mag < 0.5) continue;
          const ux = ex / mag, uy = ey / mag;
          const len = Math.min(16, 4 + 9 * Math.log10(1 + mag));
          const x0 = X(gx) - (ux * len) / 2, y0 = Y(gy) + (uy * len) / 2;
          const x1 = X(gx) + (ux * len) / 2, y1 = Y(gy) - (uy * len) / 2;
          ctx.strokeStyle = faint;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
          // arrowhead
          const ang = Math.atan2(y1 - y0, x1 - x0);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x1 - 4 * Math.cos(ang - 0.45), y1 - 4 * Math.sin(ang - 0.45));
          ctx.moveTo(x1, y1);
          ctx.lineTo(x1 - 4 * Math.cos(ang + 0.45), y1 - 4 * Math.sin(ang + 0.45));
          ctx.stroke();
        }
      }

      // charges
      for (const [qx, qy, q] of [[...QPOS, q1], [...QPOS2, q2]] as const) {
        ctx.beginPath();
        ctx.arc(X(qx), Y(qy), 9, 0, Math.PI * 2);
        ctx.fillStyle = ink;
        ctx.fill();
        ctx.fillStyle = q >= 0 ? ink : '#9a9a9a';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = q >= 0 ? '#fcfcfc' : '#1e1e1e';
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(q >= 0 ? '+' : '−', X(qx), Y(qy));
      }

      // probe
      const [ex, ey] = fieldAt(probe[0], probe[1], q1, q2);
      const mag = Math.hypot(ex, ey);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 3]);
      ctx.strokeRect(X(probe[0]) - 5, Y(probe[1]) - 5, 10, 10);
      ctx.setLineDash([]);
      ctx.fillStyle = faint;
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`E = ${mag.toFixed(1)} N/C`, X(probe[0]) + 10, Y(probe[1]) - 8);

      // scale bar
      ctx.fillStyle = faint;
      ctx.fillText('grid: 0.5 m', 10, h - 10);
    },
    [q1, q2, probe]
  );

  const [pex, pey] = fieldAt(probe[0], probe[1], q1, q2);
  const pmag = Math.hypot(pex, pey);
  const r1 = Math.hypot(probe[0] - QPOS[0], probe[1] - QPOS[1]);

  function onCanvasClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const rect = (e.target as HTMLCanvasElement).getBoundingClientRect();
    const minDim = Math.min(rect.width, rect.height);
    const mx = ((e.clientX - rect.left - rect.width / 2) / minDim) * VIEW * 2;
    const my = -((e.clientY - rect.top - rect.height / 2) / minDim) * VIEW * 2;
    if (Math.hypot(mx, my) > VIEW * 0.98) return;
    setProbe([Math.round(mx * 20) / 20, Math.round(my * 20) / 20]);
  }

  return (
    <div>
      <Row label="q₁ (left, nC)" value={`${q1 >= 0 ? '+' : ''}${q1}`}>
        <input type="range" min={-5} max={5} value={q1} onChange={(e) => setQ1(Number(e.target.value))} className="w-full accent-current" aria-label="Charge q1 in nanocoulombs" />
      </Row>
      <Row label="q₂ (right, nC)" value={`${q2 >= 0 ? '+' : ''}${q2}`}>
        <input type="range" min={-5} max={5} value={q2} onChange={(e) => setQ2(Number(e.target.value))} className="w-full accent-current" aria-label="Charge q2 in nanocoulombs" />
      </Row>
      <div className="border border-line mt-2">
        <canvas ref={ref} data-height="320" className="block cursor-crosshair" onClick={onCanvasClick} aria-label="Electric field map. Click to place the probe." />
      </div>
      <p className="sr-only" aria-live="polite">
        Field at probe ({probe[0].toFixed(2)}, {probe[1].toFixed(2)}) meters: {pmag.toFixed(1)} newtons per coulomb.
      </p>
      <div className="grid sm:grid-cols-2 gap-px bg-line border border-line mt-4 text-center">
        <div className="bg-paper px-3 py-2.5">
          <p className="kicker mb-0.5">E at probe</p>
          <p className="font-mono text-lg">
            {pmag.toFixed(1)} N/C · ({pex.toFixed(1)}, {pey.toFixed(1)})
          </p>
        </div>
        <div className="bg-paper px-3 py-2.5">
          <p className="kicker mb-0.5">1/r² check</p>
          <p className="font-mono text-lg">r₁ = {r1.toFixed(2)} m</p>
        </div>
      </div>
      <SimNote>
        Click anywhere to place the probe. To verify the inverse-square law, place the probe on the axis far from both charges and double its distance from the nearer one: E should drop by a factor of four. Flip one charge's sign and watch the field between them reverse.
      </SimNote>
      <div className="mt-3"><ResetButton onClick={() => { setQ1(3); setQ2(-3); setProbe([0, 1.4]); }} /></div>
    </div>
  );
}
