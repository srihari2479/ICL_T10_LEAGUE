import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useFranchises } from '../../hooks/useLeagueData';
import { rescanReveals } from '../../hooks/useScrollReveal';
import { Franchise } from '../../types';
import { Shield, MapPin, ChevronRight } from "lucide-react";

export const FranchiseGrid: React.FC = () => {
  const { setSelectedFranchise, setCurrentPage } = useApp();
  const { franchises } = useFranchises();
  const [filterState, setFilterState] = useState<'ALL' | 'Andhra Pradesh' | 'Telangana'>('ALL');

  const filteredFranchises = franchises.filter((f) => {
    if (filterState === 'ALL') return true;
    return f.state === filterState;
  });

  // Cards mounted by a filter switch carry the hidden start-state; re-run the
  // reveal scan so they animate in instead of staying invisible.
  useEffect(() => {
    rescanReveals();
  }, [filterState]);

  const handleCardClick = (f: Franchise) => {
    setSelectedFranchise(f);
  };

  return (
    <section className="arena adaptive grid-fx relative overflow-hidden w-full border-b border-white/10 px-4 sm:px-8 lg:px-12 xl:px-16 py-14 sm:py-20 lg:py-24">
      <span aria-hidden="true" className="watermark right-[-2%] top-6 hidden sm:block">TEAMS</span>
      <div data-reveal="fade" className="mx-auto w-full max-w-7xl space-y-10 sm:space-y-12">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="block h-1 w-12 bg-accent mb-3" aria-hidden="true" />
            <h2 className="font-bebas text-4xl sm:text-5xl lg:text-6xl leading-[0.98] tracking-wide text-[var(--kreeda-text-primary)]">
              REGIONAL POWERHOUSES
            </h2>
            <p className="text-xs sm:text-sm md:text-base text-[var(--kreeda-text-secondary)] max-w-2xl mt-1 leading-relaxed">
              Four powerhouse teams from Andhra Pradesh and four from Telangana battle for supremacy across 10 overs.
            </p>
          </div>

          {/* Filter Pills with Dynamic Theme */}
          <div className="flex items-center gap-1.5 p-1 rounded-none bg-white/5 border border-white/15 self-start md:self-auto">
            {(['ALL', 'Andhra Pradesh', 'Telangana'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilterState(tab)}
                className={`px-3 sm:px-4 py-1.5 rounded-none text-xs font-bold transition-all btn-tactile ${
                  filterState === tab
                    ? 'bg-accent text-white font-black'
                    : 'text-[var(--kreeda-text-secondary)] hover:text-[var(--kreeda-text-primary)]'
                }`}
              >
                {tab === 'ALL' ? 'All 8 Teams' : tab === 'Andhra Pradesh' ? 'Andhra (4)' : 'Telangana (4)'}
              </button>
            ))}
          </div>
        </div>

        {/* 8 Franchises Grid - 4 Columns on XL, 2 on MD, 1 on Mobile */}
        <div data-stagger className="flex sm:grid overflow-x-auto sm:overflow-visible snap-x snap-mandatory sm:snap-none -mx-4 px-4 sm:mx-0 sm:px-0 pb-3 sm:pb-0 no-scrollbar sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {filteredFranchises.map((team) => {
            const captain = team.squad.find((s) => s.isCaptain)?.name || 'Announced soon';

            return (
              <button
                type="button"
                key={team.id}
                data-reveal="rise-lg"
                onClick={() => handleCardClick(team)}
                className="panel group text-left relative overflow-hidden flex flex-col shrink-0 w-[78%] xs:w-[70%] snap-start sm:w-auto min-h-[19rem] sm:min-h-[21rem] p-5 hover:-translate-y-1 hover:shadow-[0_24px_50px_-20px_rgba(255,85,0,0.45)]"
              >
                <span aria-hidden="true" className="absolute -right-3 top-6 font-bebas text-[8.5rem] leading-none text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,0.10)] [html.light_&]:[-webkit-text-stroke-color:rgba(13,43,96,0.22)] group-hover:[-webkit-text-stroke-color:rgba(255,85,0,0.55)] transition-colors">
                  {team.shortCode}
                </span>
                <div className="relative flex items-start justify-between gap-3">
                  <div className="w-16 h-16 overflow-hidden border border-white/20 group-hover:border-accent transition-colors bg-white/5 flex-shrink-0">
                    {team.crestImage ? (
                      <img src={team.crestImage} alt={team.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-bebas text-xl text-white bg-accent/15">{team.shortCode}</div>
                    )}
                  </div>
                  <span className="px-2.5 py-0.5 border border-white/20 text-[11px] font-semibold text-white">
                    {team.state === 'Andhra Pradesh' ? 'Andhra' : 'Telangana'}
                  </span>
                </div>

                <div className="relative mt-auto pt-10 space-y-3">
                  <div>
                    <h3 className="font-bebas text-3xl leading-[0.95] tracking-wide text-white group-hover:text-accent-ink transition-colors">{team.name}</h3>
                    <p className="mt-1 text-xs text-[var(--kreeda-text-secondary)] line-clamp-1">{team.tagline}</p>
                  </div>
                  <dl className="grid grid-cols-2 gap-px bg-white/10 border border-white/10 text-xs">
                    <div className="cell p-2.5 min-w-0 overflow-hidden">
                      <dt className="text-[var(--kreeda-text-muted)]">Home hub</dt>
                      <dd className="mt-0.5 font-semibold text-white flex items-start gap-1 leading-tight min-w-0 break-words"><MapPin className="w-3 h-3 text-accent-ink flex-shrink-0" />{team.hub}</dd>
                    </div>
                    <div className="cell p-2.5 min-w-0 overflow-hidden">
                      <dt className="text-[var(--kreeda-text-muted)]">Districts</dt>
                      <dd className="mt-0.5 font-bebas text-xl leading-none text-accent-ink">{team.catchmentDistricts.length}</dd>
                    </div>
                  </dl>
                  <div className="flex items-center justify-between text-xs font-semibold text-[var(--kreeda-text-secondary)]">
                    <span>Captain: <span className="text-white">{captain}</span></span>
                    <ChevronRight className="w-4 h-4 text-accent-ink group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Catchment search CTA banner with Kreeda assets */}
        <div className="p-6 sm:p-8 rounded-none bg-accent/10 border border-accent/40 flex flex-col md:flex-row items-center justify-between gap-5 text-center md:text-left shadow-sm dark:shadow-tactile">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-none bg-[var(--kreeda-surface)] border border-accent/30 p-1 flex-shrink-0 hidden sm:block">
              <img src="/assets/kreeda/kreeda_vip_pass_badge.jpg" alt="VIP Pass" className="w-full h-full object-cover rounded-none" />
            </div>
            <div>
              <div className="font-bebas text-2xl sm:text-3xl text-[var(--kreeda-text-primary)] tracking-wide">
                WHICH FRANCHISE REPRESENTS YOUR DISTRICT?
              </div>
              <div className="text-xs sm:text-sm text-[var(--kreeda-text-secondary)] mt-0.5">
                Type your native district name to view your assigned franchise, trial location, and selection calendar.
              </div>
            </div>
          </div>

          <button
            onClick={() => setCurrentPage('zones')}
            className="py-3 px-6 rounded-none bg-accent hover:brightness-110 text-white font-bebas text-base uppercase tracking-wider font-black flex items-center gap-2 transition btn-tactile flex-shrink-0"
          >
            <span>Launch District Finder</span>
            <ChevronRight className="w-4 h-4 text-white" />
          </button>
        </div>

      </div>
    </section>
  );
};
