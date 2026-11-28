import { useMemo, useState } from 'react';
import { Row, ResetButton, SimNote } from './controls';

export default function RocketExplorer() {
  const [ve, setVe] = useState(4.0); // km/s
  const [prop, setProp] = useState(90); // t
  const [dry, setDry] = useState(15); // t
  const [payload, setPayload] = useState(5); // t
  const [staged, setStaged] = useState(false);

  const single = useMemo(() => {
    const m0 = payload + dry + prop;
    const mf = payload + dry;
    return ve * Math.log(m0 / mf);
  }, [ve, prop, dry, payload]);

  const stagedResult = useMemo(() => {
    // First stage: dry 10 t fixed + 60% of propellant; second: rest + payload.
    const d1 = Math.min(10, dry);
    const d2 = Math.max(dry - d1, 2);
    const p1 = prop * 0.6;
    const p2 = prop * 0.4;
    const m0 = payload + dry + prop;
    const m1 = payload + dry + prop - p1; // after stage 1 burnout & sep: drop d1 too
    const mf = payload + d2;
    const dv1 = ve * Math.log(m0 / m1);
    const dv2 = ve * Math.log((m1 - d1) / mf);
    return { dv1, dv2, total: dv1 + dv2 };
  }, [ve, prop, dry, payload]);

  const dv = staged ? stagedResult.total : single;
  const need = 9.4;
  const barPct = Math.min(100, (dv / need) * 100);

  return (
    <div>
      <Row label="Exhaust velocity" value={`${ve.toFixed(1)} km/s`}>
        <input type="range" min={2.5} max={4.5} step={0.1} value={ve} onChange={(e) => setVe(Number(e.target.value))} className="w-full accent-current" aria-label="Exhaust velocity in kilometers per second" />
      </Row>
      <Row label="Propellant" value={`${prop} t`}>
        <input type="range" min={10} max={150} step={5} value={prop} onChange={(e) => setProp(Number(e.target.value))} className="w-full accent-current" aria-label="Propellant mass in tonnes" />
      </Row>
      <Row label="Dry structure" value={`${dry} t`}>
        <input type="range" min={5} max={30} step={1} value={dry} onChange={(e) => setDry(Number(e.target.value))} className="w-full accent-current" aria-label="Dry structure mass in tonnes" />
      </Row>
      <Row label="Payload" value={`${payload} t`}>
        <input type="range" min={1} max={20} step={1} value={payload} onChange={(e) => setPayload(Number(e.target.value))} className="w-full accent-current" aria-label="Payload mass in tonnes" />
      </Row>
      <Row label="Architecture" value={staged ? 'two-stage' : 'single-stage'}>
        <button
          type="button"
          onClick={() => setStaged((s) => !s)}
          aria-pressed={staged}
          className={`font-mono uppercase text-[0.68rem] tracking-[0.14em] border px-3 py-1.5 transition-colors cursor-pointer ${
            staged ? 'bg-ink text-paper border-ink' : 'bg-paper text-ink-soft border-line hover:border-ink hover:text-ink'
          }`}
        >
          {staged ? 'Staging: ON' : 'Staging: OFF'}
        </button>
      </Row>

      <div className="mt-4 border border-line px-4 py-3">
        <div className="flex items-baseline justify-between mb-1.5">
          <p className="kicker">Total Δv</p>
          <p className="font-mono text-2xl">{dv.toFixed(2)} km/s</p>
        </div>
        <div className="h-2.5 bg-panel border border-line relative" role="img" aria-label={`Delta-v ${dv.toFixed(2)} of ${need} kilometers per second needed for low Earth orbit`}>
          <div className="absolute inset-y-0 left-0 bg-ink transition-[width] duration-200" style={{ width: `${barPct}%` }} />
          <div className="absolute inset-y-0 border-l border-dashed border-mute" style={{ left: '100%' }} />
        </div>
        <div className="flex justify-between mt-1">
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-faint">0</p>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-faint">LEO needs ≈ {need} km/s</p>
        </div>
        <p className={`mt-2 font-mono text-[0.72rem] uppercase tracking-[0.12em] ${dv >= need ? 'text-ink' : 'text-mute'}`}>
          {dv >= need ? '✓ Energetically sufficient for LEO (before real-world losses)' : '✗ Short of LEO — needs more Δv or staging'}
        </p>
        {staged && (
          <p className="mt-1 font-mono text-xs text-mute">
            Stage 1: +{stagedResult.dv1.toFixed(2)} · Stage 2: +{stagedResult.dv2.toFixed(2)} km/s
          </p>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {staged ? 'Two-stage' : 'Single-stage'} rocket with exhaust velocity {ve} kilometers per second produces {dv.toFixed(2)} kilometers per second of delta-v.
      </p>
      <SimNote>
        Compare levers at fixed total mass: double the propellant and read the Δv gain, then undo it and double the exhaust velocity instead. The linear lever should beat the logarithmic one — that asymmetry is the entire argument for better propellant chemistry and for staging.
      </SimNote>
      <div className="mt-3"><ResetButton onClick={() => { setVe(4.0); setProp(90); setDry(15); setPayload(5); setStaged(false); }} /></div>
    </div>
  );
}
