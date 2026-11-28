import { useEffect, useMemo, useRef, useState } from 'react';
import Fuse from 'fuse.js';

interface Doc {
  slug: string;
  title: string;
  course: string;
  courseTitle: string;
  unit: string;
  topics: string[];
  essentialQuestion: string;
  objectives: string[];
  difficulty: string;
}

const base = import.meta.env.BASE_URL;

export default function SearchApp() {
  const [docs, setDocs] = useState<Doc[] | null>(null);
  const [error, setError] = useState(false);
  const [q, setQ] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch(`${base}search-index.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(setDocs)
      .catch(() => setError(true));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const fuse = useMemo(
    () =>
      docs
        ? new Fuse(docs, {
            keys: [
              { name: 'title', weight: 3 },
              { name: 'courseTitle', weight: 2 },
              { name: 'essentialQuestion', weight: 2 },
              { name: 'objectives', weight: 1 },
              { name: 'topics', weight: 1 },
            ],
            threshold: 0.35,
            ignoreLocation: true,
          })
        : null,
    [docs]
  );

  const results = useMemo(() => {
    if (!fuse) return [];
    const query = q.trim();
    return query ? fuse.search(query, { limit: 12 }).map((r) => r.item) : docs!.slice(0, 12);
  }, [fuse, q, docs]);

  return (
    <div>
      <div className="flex items-center gap-3 rounded-2xl border-[1.5px] border-line bg-surface px-4 py-2.5 mb-6 transition-colors focus-within:border-[var(--accent)] focus-within:ring-4 focus-within:ring-[var(--accent-soft)]">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="shrink-0 text-mute">
          <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" />
          <path d="m13.5 13.5 3 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <label htmlFor="search-input" className="sr-only">
          Search lessons
        </label>
        <input
          id="search-input"
          name="search"
          ref={inputRef}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={docs ? 'Try “Riemann”, “titration”, “sampling”…' : 'Loading index…'}
          disabled={!docs}
          autoComplete="off"
          spellCheck={false}
          className="w-full min-w-0 bg-transparent font-serif text-lg text-ink outline-none placeholder:text-faint"
        />
        <kbd className="hidden sm:inline shrink-0 rounded-md border border-line bg-panel px-1.5 py-0.5 font-mono text-[0.65rem] text-faint">
          ⌘K
        </kbd>
      </div>

      {error && (
        <p className="text-ink-soft text-sm">
          The search index could not be loaded. Static hosting should serve{' '}
          <code className="font-mono text-[0.8em]">search-index.json</code> alongside this page.
        </p>
      )}

      {docs && (
        <>
          <p className="text-sm font-semibold text-mute mb-3" aria-live="polite">
            {q.trim()
              ? `${results.length} result${results.length === 1 ? '' : 's'}`
              : `${docs.length} lessons indexed`}
          </p>
          <ul className="grid gap-2">
            {results.map((r) => (
              <li key={r.slug}>
                <a
                  href={`${base}lessons/${r.slug}/`}
                  className="group block rounded-xl border-[1.5px] border-line bg-surface px-4 py-3.5 no-underline transition-colors hover:border-ink"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 mb-0.5">
                    <span className="font-serif text-lg leading-snug text-ink group-hover:underline decoration-1 underline-offset-4">
                      {r.title}
                    </span>
                    <span className="shrink-0 text-[0.7rem] font-semibold text-mute">
                      {r.courseTitle} · Unit {r.unit}
                    </span>
                  </div>
                  <p className="text-ink-soft text-sm leading-relaxed line-clamp-2">{r.essentialQuestion}</p>
                </a>
              </li>
            ))}
          </ul>
          {q.trim() && results.length === 0 && (
            <div className="mt-6 rounded-xl border-[1.5px] border-line bg-panel p-6">
              <p className="font-display text-lg font-semibold mb-1">No matches for “{q.trim()}”</p>
              <p className="text-ink-soft text-sm leading-relaxed">
                Try a shorter phrase, a topic name, or browse the{' '}
                <a className="font-semibold underline decoration-line decoration-2 underline-offset-4" href={`${base}courses/`}>
                  course catalog
                </a>{' '}
                to see what is planned.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
