import { useEffect, useRef, type ReactNode } from 'react';

export function Row({ label, children, value }: { label: string; children: ReactNode; value?: string }) {
  return (
    <label className="flex flex-wrap items-center gap-3 py-1.5 text-sm">
      <span className="w-40 shrink-0 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-mute">{label}</span>
      <span className="flex-1 min-w-40">{children}</span>
      {value !== undefined && <span className="font-mono text-xs text-ink-soft w-20 text-right">{value}</span>}
    </label>
  );
}

export function ResetButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="font-mono uppercase text-[0.68rem] tracking-[0.14em] border border-line px-3 py-1.5 bg-paper text-ink-soft hover:text-ink hover:border-ink transition-colors cursor-pointer"
    >
      Reset
    </button>
  );
}

export function SimNote({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-sm text-ink-soft leading-relaxed">{children}</p>;
}

/** Canvas that redraws via `draw` whenever `deps` change, DPR-aware, responsive. */
export function useCanvas(
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  deps: unknown[]
) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth;
    const h = Number(canvas.dataset.height ?? 300);
    const dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const styles = getComputedStyle(document.documentElement);
    draw(ctx, w, h);
    void styles;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}

export function themeVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
