import React from 'react';
import { Shield, Map, Timer, Trophy, Users } from 'lucide-react';

const MARQUEE_TAGS = [
  'ICL T10 · CRICKET PRIDE & GLORY',
  '8 REGIONAL FRANCHISES',
  '45+ CATCHMENT DISTRICTS',
  '₹1 CRORE PRIZE POOL',
  '10 EXPLOSIVE OVERS',
  'ANDHRA PRADESH & TELANGANA',
  'KREEDA LIVE TELEMETRY',
];

export const QuickStats: React.FC = () => {
  const stats = [
    { label: 'Regional Franchises', value: '8', icon: Shield, color: 'text-[#FF5500]', bg: 'bg-[#FF5500]/10', border: 'border-[#FF5500]/30', sub: 'AP & TG Powerhouses' },
    { label: 'Telugu States', value: '2', icon: Map, color: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/10', border: 'border-[#F59E0B]/30', sub: 'Andhra & Telangana' },
    { label: 'Catchment Districts', value: '45+', icon: Users, color: 'text-[#FF661A]', bg: 'bg-[#FF661A]/10', border: 'border-[#FF661A]/30', sub: '100% Talent Mapping' },
    { label: 'Balls Per Innings', value: '60', icon: Timer, color: 'text-[var(--kreeda-text-primary)]', bg: 'bg-black/5 dark:bg-white/10', border: 'border-black/10 dark:border-white/20', sub: '10 High-Octane Overs' },
    { label: 'Total Prize Pool', value: '₹1 Cr', icon: Trophy, color: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/15', border: 'border-[#F59E0B]/40', sub: 'First in AP & TG' },
  ];

  return (
    <section className="w-full border-b border-black/10 dark:border-white/10 bg-[var(--kreeda-surface)]/40 transition-colors duration-200">
      <div className="py-6 sm:py-8 w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className={`p-3.5 sm:p-4 rounded-none bg-[var(--kreeda-surface)] hover:bg-[var(--kreeda-surface-elevated)] border ${item.border} backdrop-blur-md flex flex-col justify-between transition-all duration-200 group hover:-translate-y-0.5 shadow-sm dark:shadow-tactile`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className={`p-2 rounded-none ${item.bg} ${item.color}`}>
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <span className="text-[10px] uppercase font-bold text-[var(--kreeda-text-muted)] tracking-wider">
                    Season 1
                  </span>
                </div>

                <div>
                  <div className={`font-bebas text-2xl sm:text-3xl md:text-4xl tracking-wide leading-none ${item.color}`}>
                    {item.value}
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-[var(--kreeda-text-primary)] mt-1">
                    {item.label}
                  </div>
                  <div className="text-[11px] sm:text-xs text-[var(--kreeda-text-muted)] mt-0.5">
                    {item.sub}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Continuous Orange Broadcast Ticker Bar */}
      <div className="w-full overflow-hidden border-t border-white/15 bg-gradient-to-r from-[#E54800] via-[#FF5500] to-[#E54800] py-3">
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
