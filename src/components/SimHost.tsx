import { lazy, Suspense, type ComponentType } from 'react';

const registry: Record<string, () => Promise<{ default: ComponentType }>> = {
  riemann: () => import('./simulations/RiemannExplorer'),
  kinematics: () => import('./simulations/KinematicsGrapher'),
  efield: () => import('./simulations/ChargeField'),
  titration: () => import('./simulations/TitrationCurve'),
  sampling: () => import('./simulations/SamplingDist'),
  causation: () => import('./simulations/CausationChain'),
  rhetoric: () => import('./simulations/RhetoricAnalyzer'),
  rocket: () => import('./simulations/RocketExplorer'),
  questionbuilder: () => import('./simulations/QuestionBuilder'),
};

const cache = new Map<string, ComponentType>();

function LazySim({ name }: { name: string }) {
  if (!cache.has(name)) {
    const load = registry[name];
    if (!load) return <p className="text-mute font-mono text-sm">Unknown simulation: {name}</p>;
    const Lazy = lazy(load);
    cache.set(name, Lazy);
  }
  const Component = cache.get(name)!;
  return (
    <Suspense fallback={<p className="font-mono text-xs uppercase tracking-[0.14em] text-mute">Loading simulation…</p>}>
      <Component />
    </Suspense>
  );
}

export default function SimHost({ sim }: { sim: string }) {
  return <LazySim name={sim} />;
}
