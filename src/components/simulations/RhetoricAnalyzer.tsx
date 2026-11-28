import { useState } from 'react';
import { ResetButton, SimNote } from './controls';

const STEPS = [
  {
    id: 'frame',
    title: 'Choice 1 — The 1776 frame',
    quote: '“Four score and seven years ago our fathers brought forth on this continent a new nation, conceived in liberty …”',
    prompt: 'Why point at 1776 (the Declaration) rather than 1787 (the Constitution)? What situation does that answer?',
    analysis:
      '1776 grounds the nation in a proposition — equality — rather than a negotiated structure. Lincoln thereby makes the war a test of whether that proposition survives, and gives himself a standard the Union can still be measured against. The Constitution with its compromises is quietly moved off stage; the founding becomes a claim about justice, not just a legal order. That framing also opens room for emancipation without naming it.',
  },
  {
    id: 'refusal',
    title: 'Choice 2 — The strategic refusal',
    quote: '“But, in a larger sense, we can not dedicate — we can not consecrate — we can not hallow — this ground.”',
    prompt: 'The ceremony\'s whole purpose is consecrating a cemetery. Why does Lincoln refuse it — and to whom does the work then belong?',
    analysis:
      'Each synonym (dedicate → consecrate → hallow) raises the ritual stakes, and the triple negation then rejects the premise the audience gathered on. By denying the living can do the dead\'s work, Lincoln transfers authority over the ground\'s meaning to the soldiers — and converts a funeral oration into an assignment: the unfinished work passes to "us the living." The grieving frame becomes a mobilization frame.',
  },
  {
    id: 'tricolon',
    title: 'Choice 3 — The preposition tricolon',
    quote: '“…that government of the people, by the people, for the people, shall not perish from the earth.”',
    prompt: 'What work does repeating "the people" under three different prepositions do that a single phrase ("popular government") would not?',
    analysis:
      'Of / by / for distributes agency three ways: origin (the people authorize it), agency (the people operate it), benefit (the people receive it). The syntax performs popular sovereignty rather than asserting it. And "perish from the earth" widens the audience beyond the crowd — this is now addressed to posterity, turning a cemetery dedication into a civilizational wager.',
  },
];

export default function RhetoricAnalyzer() {
  const [step, setStep] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [notes, setNotes] = useState<string[]>(['', '', '']);
  const [done, setDone] = useState(false);

  const current = STEPS[step];

  if (done) {
    return (
      <div className="border border-line px-5 py-6">
        <p className="kicker mb-3">Analysis complete</p>
        <p className="font-serif text-lg mb-3">Carry these moves into your own rhetorical essays:</p>
        <ul className="space-y-2 text-[0.95rem] leading-relaxed text-ink-soft list-none pl-0">
          <li>— Device + meaning + <strong>effect on this audience in this situation</strong>. The third term is what separates analysis from summary.</li>
          <li>— Quote briefly and precisely; two well-chosen words often carry more than a whole sentence.</li>
          <li>— Every claim about the text must be checkable by re-reading it.</li>
          <li>— Name the pivot: where does the speech stop doing what the occasion asked and start doing Lincoln's real work?</li>
        </ul>
        <div className="mt-5">
          <ResetButton onClick={() => { setStep(0); setRevealed(false); setDone(false); setNotes(['', '', '']); }} />
        </div>
      </div>
    );
  }

  return (
    <div className="border border-line">
      <div className="px-5 py-3 border-b border-line flex items-center justify-between">
        <p className="kicker">{current.title}</p>
        <p className="font-mono text-xs text-faint">{step + 1} / {STEPS.length}</p>
      </div>
      <div className="px-5 py-5">
        <blockquote className="font-serif text-[1.05rem] leading-relaxed border-l-2 border-l-ink pl-4 mb-4">
          {current.quote}
        </blockquote>
        <p className="text-[0.95rem] leading-relaxed mb-3">{current.prompt}</p>
        <label className="kicker block mb-1" htmlFor="rhet-note">Your analysis (write before revealing)</label>
        <textarea
          id="rhet-note"
          value={notes[step]}
          onChange={(e) => setNotes((prev) => prev.map((v, i) => (i === step ? e.target.value : v)))}
          rows={3}
          placeholder="In this situation, this choice … because …"
          className="w-full bg-paper text-ink border border-line px-3 py-2 text-sm leading-relaxed resize-y"
        />
        {!revealed ? (
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="mt-3 font-mono uppercase text-[0.68rem] tracking-[0.14em] border border-ink bg-ink text-paper px-3 py-1.5 cursor-pointer hover:opacity-85 transition-opacity"
          >
            Reveal a model analysis
          </button>
        ) : (
          <div className="mt-4 border-l-2 border-l-faint pl-4 text-[0.93rem] leading-relaxed text-ink-soft">
            <p className="kicker mb-1.5">Model analysis</p>
            <p>{current.analysis}</p>
            <p className="mt-2 text-faint font-mono text-xs">Compare: did you connect the choice to the situation — or describe the device?</p>
          </div>
        )}
      </div>
      <div className="px-5 py-3 border-t border-line flex justify-between">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => { setStep((s) => s - 1); setRevealed(false); }}
          className="font-mono uppercase text-[0.68rem] tracking-[0.14em] text-mute hover:text-ink disabled:opacity-30 cursor-pointer bg-transparent border-0"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={() => {
            if (step === STEPS.length - 1) setDone(true);
            else { setStep((s) => s + 1); setRevealed(false); }
          }}
          className="font-mono uppercase text-[0.68rem] tracking-[0.14em] text-ink hover:underline underline-offset-4 cursor-pointer bg-transparent border-0"
        >
          {step === STEPS.length - 1 ? 'Finish' : 'Next choice →'}
        </button>
      </div>
      <div className="px-5 pb-4">
        <SimNote>
          The quotation is from Lincoln's Gettysburg Address (1863), a public-domain US government text.
        </SimNote>
      </div>
    </div>
  );
}
