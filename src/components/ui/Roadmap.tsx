import React from 'react';

export interface RoadmapStep { when: string; title: string; text: string }

/** Vertical timeline on mobile, horizontal-flow grid on desktop. Used for every participation and growth roadmap. */
export const Roadmap: React.FC<{ steps: RoadmapStep[]; columns?: 3 | 4 | 6 }> = ({ steps, columns = 3 }) => {
  const cols = columns === 6 ? 'lg:grid-cols-3 xl:grid-cols-6' : columns === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3';
  return (
    <ol className={`grid grid-cols-1 sm:grid-cols-2 ${cols} gap-3 sm:gap-4`}>
      {steps.map((s, i) => (
        <li key={s.title} className="cell relative p-5 sm:p-6 space-y-2 bg-[var(--kreeda-surface)] border border-[var(--kreeda-border-subtle)]">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 flex items-center justify-center bg-accent text-[#070B14] font-bebas text-lg leading-none">{i + 1}</span>
            <span className="text-xs sm:text-sm font-bold text-accent-ink">{s.when}</span>
          </div>
          <h3 className="font-bebas text-2xl tracking-wide text-[var(--kreeda-text-primary)]">{s.title}</h3>
          <p className="text-sm leading-relaxed text-[var(--kreeda-text-secondary)]">{s.text}</p>
        </li>
      ))}
    </ol>
  );
};

/** Small stat/fact grid. */
export const FactGrid: React.FC<{ items: { label: string; value: string }[] }> = ({ items }) => (
  <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--kreeda-border-subtle)] border border-[var(--kreeda-border-subtle)]">
    {items.map((f) => (
      <div key={f.label} className="cell p-5 bg-[var(--kreeda-surface)]">
        <dt className="text-sm font-semibold text-accent-ink">{f.label}</dt>
        <dd className="mt-1 text-sm sm:text-base font-semibold leading-snug text-[var(--kreeda-text-primary)]">{f.value}</dd>
      </div>
    ))}
  </dl>
);

/** Simple titled card grid. */
export const InfoCards: React.FC<{ items: { title: string; text: string; badge?: string }[]; columns?: 2 | 3 }> = ({ items, columns = 3 }) => (
  <div className={`grid grid-cols-1 sm:grid-cols-2 ${columns === 3 ? 'lg:grid-cols-3' : ''} gap-4 sm:gap-5`}>
    {items.map((it) => (
      <div key={it.title} className="panel p-5 sm:p-6 space-y-2 border-t-4 border-t-accent">
        {it.badge && <span className="inline-block px-2 py-0.5 bg-accent/15 border border-accent/30 text-accent-ink text-xs font-bold">{it.badge}</span>}
        <h3 className="font-bebas text-2xl tracking-wide text-[var(--kreeda-text-primary)]">{it.title}</h3>
        <p className="text-sm leading-relaxed text-[var(--kreeda-text-secondary)]">{it.text}</p>
      </div>
    ))}
  </div>
);
