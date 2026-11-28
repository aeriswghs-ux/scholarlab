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
      <div className="flex items-center gap-3 border border-line px-4 py-3 mb-8 focus-within:border-ink transition-colors">
        <label htmlFor="search-input" className="kicker shrink-0">
          Query
        </label>
        <input
          id="search-input"
          ref={inputRef}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={docs ? 'Try “Riemann”, “titration”, “sampling”…' : 'Loading index…'}
          disabled={!docs}
          autoComplete="off"
          className="w-full bg-transparent outline-none font-serif text-lg placeholder:text-faint"
        />
        <kbd className="hidden sm:inline font-mono text-[0.65rem] uppercase tracking-[0.12em] text-faint border border-line px-1.5 py-0.5">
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
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-faint mb-4" aria-live="polite">
            {q.trim() ? `${results.length} result${results.length === 1 ? '' : 's'}` : `${docs.length} lessons indexed`}
          </p>
          <ul className="divide-y divide-line border-y border-line">
            {results.map((r) => (
              <li key={r.slug}>
                <a href={`${base}lessons/${r.slug}/`} className="block py-4 no-underline group">
                  <div className="flex items-baseline justify-between gap-4 mb-1">
                    <span className="font-serif text-lg group-hover:underline decoration-line underline-offset-4">
                      {r.title}
                    </span>
                    <span className="shrink-0 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-faint">
                      {r.courseTitle} · Unit {r.unit}
                    </span>
                  </div>
                  <p className="text-ink-soft text-sm leading-relaxed">{r.essentialQuestion}</p>
                </a>
              </li>
            ))}
          </ul>
          {q.trim() && results.length === 0 && (
            <p className="text-ink-soft text-sm mt-6">
              No matches. Coverage is still growing — check the{' '}
              <a className="underline decoration-line underline-offset-4" href={`${base}courses/`}>
                course catalog
              </a>{' '}
              to see what is planned.
            </p>
          )}
        </>
      )}
    </div>
  );
}
