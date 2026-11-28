import { useState } from 'react';
import { ResetButton, SimNote } from './controls';

type Kind = 'structural' | 'trigger' | null;

const EVENTS = [
  { id: 'syw', year: '1763', label: 'Seven Years\' War ends; imperial debt doubles', kind: 'structural' as Kind, influence: 4 },
  { id: 'salutary', year: 'pre-1763', label: 'Salutary neglect: 150 years of loose imperial control', kind: 'structural' as Kind, influence: 5 },
  { id: 'stamp', year: '1765', label: 'Stamp Act + colonial resistance machinery (congresses, boycotts)', kind: 'trigger' as Kind, influence: 5 },
  { id: 'ideology', year: '1760s–70s', label: 'Republican ideology frames power as ever-expanding', kind: 'structural' as Kind, influence: 4 },
  { id: 'tea', year: '1773–74', label: 'Tea crisis; Coercive Acts; First Continental Congress', kind: 'trigger' as Kind, influence: 4 },
  { id: 'lexington', year: '1775', label: 'Lexington and Concord; fighting begins', kind: 'trigger' as Kind, influence: 3 },
  { id: 'declaration', year: '1776', label: 'Declaration of Independence', kind: 'trigger' as Kind, influence: 2 },
];

export default function CausationChain() {
  const [kinds, setKinds] = useState<Record<string, Kind>>(() =>
    Object.fromEntries(EVENTS.map((e) => [e.id, e.kind]))
  );
  const [weights, setWeights] = useState<Record<string, number>>(() =>
    Object.fromEntries(EVENTS.map((e) => [e.id, e.influence]))
  );
  const [strongest, setStrongest] = useState('stamp');
  const [defense, setDefense] = useState('');

  const structural = EVENTS.filter((e) => kinds[e.id] === 'structural').length;
  const triggers = EVENTS.filter((e) => kinds[e.id] === 'trigger').length;
  const classified = EVENTS.filter((e) => kinds[e.id]).length;

  return (
    <div>
      <p className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-mute mb-4">
        Classify each link — structural cause or trigger? Then weigh its influence.
      </p>
      <ol className="relative border-l border-line ml-2 space-y-4">
        {EVENTS.map((e) => (
          <li key={e.id} className="pl-5 relative">
            <span className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-ink" aria-hidden="true" />
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-mono text-xs text-faint w-16 shrink-0">{e.year}</span>
              <span className="flex-1 min-w-48 text-[0.95rem]">{e.label}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1.5">
              {(['structural', 'trigger'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKinds((prev) => ({ ...prev, [e.id]: k }))}
                  aria-pressed={kinds[e.id] === k}
                  className={`font-mono uppercase text-[0.65rem] tracking-[0.12em] px-2.5 py-1 border transition-colors cursor-pointer ${
                    kinds[e.id] === k
                      ? 'bg-ink text-paper border-ink'
                      : 'bg-paper text-mute border-line hover:border-ink hover:text-ink'
                  }`}
                >
                  {k}
                </button>
              ))}
              <label className="flex items-center gap-2 ml-2 text-sm text-mute">
                influence
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={weights[e.id] ?? 3}
                  onChange={(ev) => setWeights((prev) => ({ ...prev, [e.id]: Number(ev.target.value) }))}
                  className="accent-current w-24"
                  aria-label={`Influence of ${e.label}`}
                />
                <span className="font-mono text-xs w-3">{weights[e.id] ?? 3}</span>
              </label>
            </div>
          </li>
        ))}
      </ol>

      <div className="grid sm:grid-cols-3 gap-px bg-line border border-line mt-6 text-center">
        <div className="bg-paper px-3 py-2.5"><p className="kicker mb-0.5">Structural links</p><p className="font-mono text-lg">{structural}</p></div>
        <div className="bg-paper px-3 py-2.5"><p className="kicker mb-0.5">Triggers</p><p className="font-mono text-lg">{triggers}</p></div>
        <div className="bg-paper px-3 py-2.5"><p className="kicker mb-0.5">Unclassified</p><p className="font-mono text-lg">{EVENTS.length - classified}</p></div>
      </div>

      <div className="mt-6 border border-line px-4 py-3">
        <label className="kicker block mb-2" htmlFor="strongest-link">Your strongest link</label>
        <select
          id="strongest-link"
          value={strongest}
          onChange={(e) => setStrongest(e.target.value)}
          className="bg-paper text-ink border border-line px-2 py-1 text-sm cursor-pointer w-full sm:w-auto"
        >
          {EVENTS.map((e) => (
            <option key={e.id} value={e.id}>{e.label}</option>
          ))}
        </select>
        <label className="kicker block mt-3 mb-1" htmlFor="link-defense">Defend it in two sentences</label>
        <textarea
          id="link-defense"
          value={defense}
          onChange={(e) => setDefense(e.target.value)}
          rows={3}
          placeholder="Because … (a grader can only reward what you make explicit)"
          className="w-full bg-paper text-ink border border-line px-3 py-2 text-sm leading-relaxed resize-y"
        />
      </div>

      <SimNote>
        There is no answer key for classification — there is a defensible argument. If you labeled 1763's debt crisis a trigger, can you defend why? Try: the war ended, but Britain's *policy choice* to tax was the trigger; the debt itself was structural. That argument, made explicitly, is Period 3 sophistication.
      </SimNote>
      <div className="mt-3">
        <ResetButton onClick={() => {
          setKinds(Object.fromEntries(EVENTS.map((e) => [e.id, e.kind])));
          setWeights(Object.fromEntries(EVENTS.map((e) => [e.id, e.influence])));
          setStrongest('stamp');
          setDefense('');
        }} />
      </div>
    </div>
  );
}
