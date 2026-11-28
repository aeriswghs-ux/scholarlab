import { useMemo, useState } from 'react';
import { Row, ResetButton, SimNote, useCanvas, themeVar } from './controls';

const CA = 0.1; // analyte M
const VA = 25.0; // mL
const CB = 0.1; // titrant M (NaOH)
const VMAX = 50;
const KW = 1e-14;

function pHAt(V: number, isWeak: boolean, Ka: number): number {
  const molA = CA * (VA / 1000);
  const molB = CB * (V / 1000);
  const totalV = (VA + V) / 1000;
  const toH = (c: number) => -Math.log10(Math.max(c, 1e-14));

  if (!isWeak) {
    if (V === 0) return 1;
    if (molB < molA - 1e-12) return toH((molA - molB) / totalV);
    if (Math.abs(molB - molA) <= 1e-12) return 7;
    return 14 + Math.log10((molB - molA) / totalV);
  }

  if (V === 0) {
    const c = CA;
    const h = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * c)) / 2;
    return toH(h);
  }
  if (molB < molA - 1e-12) {
    // Henderson–Hasselbalch on remaining buffer
    const ha = (molA - molB) / totalV;
    const a = molB / totalV;
    return -Math.log10(Ka) + Math.log10(a / ha);
  }
  if (Math.abs(molB - molA) <= 1e-12) {
    const Kb = KW / Ka;
    const c = molA / totalV;
    const oh = (-Kb + Math.sqrt(Kb * Kb + 4 * Kb * c)) / 2;
    return 14 + Math.log10(oh);
  }
  return 14 + Math.log10((molB - molA) / totalV);
}

export default function TitrationCurve() {
  const [isWeak, setIsWeak] = useState(false);
  const [kaExp, setKaExp] = useState(-5);
  const Ka = Math.pow(10, kaExp);

  const pts = useMemo(() => {
    const arr: [number, number][] = [];
    for (let i = 0; i <= 400; i++) {
      const V = (VMAX * i) / 400;
      arr.push([V, Math.min(14, Math.max(0, pHAt(V, isWeak, Ka)))]);
    }
    return arr;
  }, [isWeak, Ka]);

  const ref = useCanvas(
    (ctx, w, h) => {
      const ink = themeVar('--ink');
      const faint = themeVar('--faint');
      const line = themeVar('--line');
      const padL = 40, padR = 14, padT = 12, padB = 28;
      const pw = w - padL - padR, ph = h - padT - padB;
      const X = (v: number) => padL + (v / VMAX) * pw;
      const Y = (p: number) => padT + (1 - p / 14) * ph;

      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = line;
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = faint;

      for (const p of [0, 2, 4, 6, 8, 10, 12, 14]) {
        ctx.beginPath(); ctx.moveTo(padL, Y(p)); ctx.lineTo(padL + pw, Y(p)); ctx.stroke();
        ctx.textAlign = 'right';
        ctx.fillText(String(p), padL - 5, Y(p) + 3);
      }
      ctx.textAlign = 'center';
      for (const v of [10, 20, 30, 40]) ctx.fillText(String(v), X(v), padT + ph + 16);
      ctx.fillText('mL NaOH added', padL + pw / 2, padT + ph + 28);

      // equivalence line (25 mL)
      ctx.strokeStyle = faint;
      ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(X(25), padT); ctx.lineTo(X(25), padT + ph); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillText('equiv.', X(25), padT + 10);

      // pKa line for weak
      if (isWeak) {
        const pKa = -kaExp;
        ctx.strokeStyle = faint;
        ctx.setLineDash([2, 4]);
        ctx.beginPath(); ctx.moveTo(padL, Y(pKa)); ctx.lineTo(padL + pw, Y(pKa)); ctx.stroke();
        ctx.setLineDash([]);
        ctx.textAlign = 'left';
        ctx.fillText(`pKa = ${pKa.toFixed(1)}`, padL + 4, Y(pKa) - 4);
        // half-equivalence dot
        ctx.fillStyle = ink;
        ctx.beginPath(); ctx.arc(X(12.5), Y(pKa), 4, 0, Math.PI * 2); ctx.fill();
      }

      // curve
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      pts.forEach(([v, p], i) => {
        if (i === 0) ctx.moveTo(X(v), Y(p));
        else ctx.lineTo(X(v), Y(p));
      });
      ctx.stroke();

      // equivalence dot
      const eqPh = pHAt(25, isWeak, Ka);
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.arc(X(25), Y(eqPh), 4, 0, Math.PI * 2); ctx.fill();
    },
    [pts, isWeak, kaExp]
  );

  const startPh = pHAt(0, isWeak, Ka);
  const eqPh = pHAt(25, isWeak, Ka);

  return (
    <div>
      <Row label="Analyte" value={isWeak ? 'weak acid' : 'strong acid'}>
        <select
          value={isWeak ? 'weak' : 'strong'}
          onChange={(e) => setIsWeak(e.target.value === 'weak')}
          className="bg-paper text-ink border border-line px-2 py-1 text-sm cursor-pointer w-full"
        >
          <option value="strong">Strong acid (0.100 M HCl, 25.0 mL)</option>
          <option value="weak">Weak acid (0.100 M HA, 25.0 mL)</option>
        </select>
      </Row>
      {isWeak && (
        <Row label={`K_a = 1×10^${kaExp}`} value={`pKa ${(-kaExp).toFixed(1)}`}>
          <input type="range" min={-7} max={-2} step={0.5} value={kaExp} onChange={(e) => setKaExp(Number(e.target.value))} className="w-full accent-current" aria-label="Acid dissociation constant, exponent" />
        </Row>
      )}
      <div className="border border-line mt-2">
        <canvas ref={ref} data-height="340" className="block" aria-hidden="true" />
      </div>
      <p className="sr-only" aria-live="polite">
        {isWeak ? 'Weak' : 'Strong'} acid titrated with 0.1 molar sodium hydroxide. Initial pH {startPh.toFixed(2)}; pH at equivalence {eqPh.toFixed(2)} at 25 milliliters.
      </p>
      <div className="grid sm:grid-cols-3 gap-px bg-line border border-line mt-4 text-center">
        <div className="bg-paper px-3 py-2.5"><p className="kicker mb-0.5">Initial pH</p><p className="font-mono text-lg">{startPh.toFixed(2)}</p></div>
        <div className="bg-paper px-3 py-2.5"><p className="kicker mb-0.5">pH at equiv.</p><p className="font-mono text-lg">{eqPh.toFixed(2)}</p></div>
        <div className="bg-paper px-3 py-2.5"><p className="kicker mb-0.5">Equiv. volume</p><p className="font-mono text-lg">25.0 mL</p></div>
      </div>
      <SimNote>
        Equivalence sits at exactly 25.0 mL for both acids — stoichiometry sets it, not strength. Strength instead decides the starting height, the buffer plateau at pH = pKa (half-equivalence dot), and how far above 7 the equivalence point lands.
      </SimNote>
      <div className="mt-3"><ResetButton onClick={() => { setIsWeak(false); setKaExp(-5); }} /></div>
    </div>
  );
}
