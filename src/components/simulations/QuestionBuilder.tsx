import { useMemo, useState } from 'react';
import { ResetButton, SimNote } from './controls';

const FINER = [
  { id: 'feasible', label: 'Feasible' },
  { id: 'interesting', label: 'Interesting' },
  { id: 'novel', label: 'Novel' },
  { id: 'ethical', label: 'Ethical' },
  { id: 'relevant', label: 'Relevant' },
] as const;

type FinerId = (typeof FINER)[number]['id'];

export default function QuestionBuilder() {
  const [vague, setVague] = useState('');
  const [population, setPopulation] = useState('');
  const [iv, setIv] = useState('');
  const [dv, setDv] = useState('');
  const [controls, setControls] = useState('');
  const [scores, setScores] = useState<Record<FinerId, number>>({
    feasible: 3, interesting: 3, novel: 2, ethical: 4, relevant: 3,
  });
  const [justs, setJusts] = useState<Record<FinerId, string>>({
    feasible: '', interesting: '', novel: '', ethical: '', relevant: '',
  });
  const [copied, setCopied] = useState(false);

  const testable = useMemo(() => {
    if (!population && !iv && !dv) return '';
    return `Among ${population || '…'}, how does ${iv || '…'} relate to ${dv || '…'}, controlling for ${controls || '…'}?`;
  }, [population, iv, dv, controls]);

  const weakest = FINER.reduce((a, b) => (scores[a.id] <= scores[b.id] ? a : b));

  const exportText = `## Research question draft

**Curiosity (vague):** ${vague || '—'}

**Testable form:** ${testable || '—'}

**FINER assessment** (${new Date().toISOString().slice(0, 10)})
${FINER.map(
  (f) => `- ${f.label}: ${scores[f.id]}/5 — ${justs[f.id] || '(justify this)'}`
).join('\n')}

**Weakest criterion:** ${weakest.label} — defend or fix it next.
`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(exportText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  }

  function download() {
    const blob = new Blob([exportText], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'research-question.md';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <section>
        <p className="kicker mb-2">Step 1 — Start from curiosity</p>
        <label className="sr-only" htmlFor="qb-vague">Your vague question</label>
        <textarea
          id="qb-vague"
          value={vague}
          onChange={(e) => setVague(e.target.value)}
          rows={2}
          placeholder="e.g., Are plant-based milks better?"
          className="w-full bg-paper text-ink border border-line px-3 py-2 text-sm leading-relaxed resize-y"
        />
      </section>

      <section>
        <p className="kicker mb-2">Step 2 — Fill the variable slots</p>
        <div className="grid sm:grid-cols-2 gap-3">
          {(
            [
              ['Population you can reach', population, setPopulation, 'students in my grade'],
              ['Independent variable', iv, setIv, 'phone use in the hour before bed'],
              ['Dependent variable (measurable)', dv, setDv, 'sleep onset latency (minutes)'],
              ['Controls', controls, setControls, 'caffeine intake, usual bedtime'],
            ] as const
          ).map(([label, value, setter, ph]) => (
            <label key={label} className="block">
              <span className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-mute">{label}</span>
              <input
                type="text"
                value={value as string}
                onChange={(e) => (setter as (v: string) => void)(e.target.value)}
                placeholder={ph}
                className="mt-1 w-full bg-paper text-ink border border-line px-3 py-1.5 text-sm"
              />
            </label>
          ))}
        </div>
        {testable && (
          <p className="mt-3 border-l-2 border-l-ink pl-4 font-serif text-[1.02rem] leading-relaxed" aria-live="polite">
            {testable}
          </p>
        )}
      </section>

      <section>
        <p className="kicker mb-2">Step 3 — Score FINER honestly</p>
        <div className="space-y-3">
          {FINER.map((f) => (
            <div key={f.id} className="grid sm:grid-cols-[110px_130px_1fr] gap-2 items-center">
              <span className="font-mono text-[0.72rem] uppercase tracking-[0.12em]">{f.label}</span>
              <label className="flex items-center gap-2 text-sm text-mute">
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={scores[f.id]}
                  onChange={(e) => setScores((p) => ({ ...p, [f.id]: Number(e.target.value) }))}
                  className="accent-current w-20"
                  aria-label={`${f.label} score`}
                />
                <span className="font-mono text-xs w-6">{scores[f.id]}/5</span>
              </label>
              <input
                type="text"
                value={justs[f.id]}
                onChange={(e) => setJusts((p) => ({ ...p, [f.id]: e.target.value }))}
                placeholder={`Why ${scores[f.id]}/5? One concrete sentence.`}
                aria-label={`${f.label} justification`}
                className="bg-paper text-ink border border-line px-3 py-1.5 text-sm w-full"
              />
            </div>
          ))}
        </div>
        <p className="mt-3 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-ink">
          Weakest: {weakest.label} ({scores[weakest.id]}/5) — defend it or fix it.
        </p>
      </section>

      <section className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={copy}
          className="font-mono uppercase text-[0.68rem] tracking-[0.14em] border border-ink bg-ink text-paper px-3 py-1.5 cursor-pointer hover:opacity-85 transition-opacity"
        >
          {copied ? 'Copied' : 'Copy to clipboard'}
        </button>
        <button
          type="button"
          onClick={download}
          className="font-mono uppercase text-[0.68rem] tracking-[0.14em] border border-line px-3 py-1.5 bg-paper text-ink-soft hover:text-ink hover:border-ink transition-colors cursor-pointer"
        >
          Download .md
        </button>
        <ResetButton onClick={() => {
          setVague(''); setPopulation(''); setIv(''); setDv(''); setControls('');
          setScores({ feasible: 3, interesting: 3, novel: 2, ethical: 4, relevant: 3 });
          setJusts({ feasible: '', interesting: '', novel: '', ethical: '', relevant: '' });
        }} />
      </section>

      <SimNote>
        Your draft is stored only in this page — nothing is uploaded. The Phase 7 research workspace will keep scored questions like this linked to your literature notes and preregistration.
      </SimNote>
    </div>
  );
}
