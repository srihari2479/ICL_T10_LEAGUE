import React, { useRef } from 'react';
import { useCountUp } from '../../hooks/useScrollReveal';

const MARQUEE_TAGS = [
  'ICL T10 · SEASON 1',
  '25 FEB – 7 MAR 2027',
  '8 REGIONAL FRANCHISES',
  '54 MAPPED DISTRICTS',
  '₹1 CRORE PRIZE POOL',
  '10 OVERS A SIDE',
  'ANDHRA PRADESH & TELANGANA',
  'LIVE SCORING ON KREEDA',
];

const STATS = [
  { label: 'Regional franchises', value: '8', sub: '4 in Andhra Pradesh, 4 in Telangana' },
  { label: 'Matches', value: '31', sub: '28 league, 2 semi-finals, 1 final' },
  { label: 'Mapped districts', value: '54', sub: 'Every district belongs to a team' },
  { label: 'Squad per team', value: '16', sub: 'Plus one female brand icon' },
  { label: 'Total prize pool', value: '₹1 Cr', sub: 'Season 1 awards' },
];

const StatValue: React.FC<{ value: string }> = ({ value }) => {
  const ref = useRef<HTMLSpanElement>(null);
  useCountUp(ref, value);
  return <span ref={ref}>{value}</span>;
};

export const QuickStats: React.FC = () => {
  return (
    <section className="arena adaptive grid-fx w-full border-b border-white/10">
      <div className="px-4 sm:px-8 lg:px-12 xl:px-16 py-10 sm:py-14">
        <dl data-stagger className="mx-auto max-w-7xl grid grid-cols-2 lg:grid-cols-5 gap-px bg-white/10 border border-white/10">
          {STATS.map((item, i) => (
            <div
              key={item.label}
              data-reveal="flip"
              className={`group cell relative p-5 sm:p-6 flex flex-col gap-2 overflow-hidden transition-colors ${
                i === STATS.length - 1 ? 'col-span-2 lg:col-span-1' : ''
              }`}
            >
              <span aria-hidden="true" className="absolute left-0 top-0 h-full w-0.5 bg-accent scale-y-0 group-hover:scale-y-100 origin-top transition-transform duration-300" />
              <dd className="font-bebas text-6xl sm:text-7xl leading-none tracking-wide text-white tabular-nums">
                <StatValue value={item.value} />
              </dd>
              <dt className="text-sm font-bold text-accent-ink">{item.label}</dt>
              <p className="text-xs leading-snug text-[var(--kreeda-text-muted)]">{item.sub}</p>
            </div>
          ))}
        </dl>
      </div>

      {/* Continuous Orange Broadcast Ticker Bar */}
      <div className="w-full overflow-hidden border-t border-white/15 bg-accent py-3">
        <div className="animate-icl-marquee">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-8 pr-8">
              {MARQUEE_TAGS.map((tag) => (
                <span key={`${dup}-${tag}`} className="inline-flex items-center gap-8">
                  <span className="font-bebas text-lg sm:text-2xl tracking-[0.14em] text-white uppercase">
                    {tag}
                  </span>
                  <span aria-hidden="true" className="text-xs text-[#0A0F1D] font-black">
                    ◆
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
