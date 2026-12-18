import React, { useState } from 'react';
import { PageHero } from '../ui/Section';
import { useApp } from '../../context/AppContext';
import { useFranchises } from '../../hooks/useLeagueData';
import { Shield, MapPin, Users, UserPlus } from "lucide-react";
import { FranchiseOwnershipSection } from './FranchiseOwnershipSection';

export const TeamsView: React.FC = () => {
  const { setSelectedFranchise, setCurrentPage } = useApp();
  const { franchises } = useFranchises();
  const [selectedState, setSelectedState] = useState<'ALL' | 'Andhra Pradesh' | 'Telangana'>('ALL');

  const filteredTeams = franchises.filter((team) => {
    if (selectedState === 'ALL') return true;
    return team.state === selectedState;
  });

  return (
    <div className="w-full pt-0 pb-10 sm:pb-14 px-2.5 xs:px-4 sm:px-8 lg:px-12 xl:px-16 space-y-6 sm:space-y-10 pb-8">
      
      <PageHero title="FRANCHISES &amp; SQUAD ROSTERS" description="Representing the proud sporting culture of Andhra Pradesh and Telangana. Explore team identities, home stadiums, mentors, and squads." watermark="FRANCHISES" image="/assets/media_vizag_stadium.jpg" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-5">

        {/* State Filter Pills */}
        <div className="w-full sm:w-auto grid grid-cols-3 sm:flex items-center gap-1 p-1 rounded-none sm:rounded-none bg-[var(--kreeda-surface)] border border-black/10 dark:border-white/15 self-start md:self-auto shadow-sm">
          {(['ALL', 'Andhra Pradesh', 'Telangana'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setSelectedState(tab)}
              className={`px-2 xs:px-3 sm:px-4 py-1.5 sm:py-2 rounded-none sm:rounded-none text-[11px] xs:text-xs font-bold transition-all text-center justify-center whitespace-nowrap btn-tactile ${
                selectedState === tab
                  ? 'bg-accent text-white font-black'
                  : 'text-[var(--kreeda-text-secondary)] hover:text-[var(--kreeda-text-primary)]'
              }`}
            >
              {tab === 'ALL' ? 'All (8)' : tab === 'Andhra Pradesh' ? 'AP (4)' : 'TG (4)'}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Teams - 2 Column Full-Screen Width */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {filteredTeams.map((team) => {
          const captain = team.squad.find((s) => s.isCaptain)?.name || 'Announced soon';

          return (
            <div
              key={team.id}
              className="glass-card p-3.5 xs:p-5 sm:p-7 flex flex-col justify-between space-y-4 hover:border-accent/60 transition-all duration-300 relative overflow-hidden"
            >
              <span aria-hidden="true" className="pointer-events-none absolute -right-2 -top-4 font-bebas text-[9rem] leading-none text-transparent [-webkit-text-stroke:1.5px_rgba(130,140,170,0.16)] [html.light_&]:[-webkit-text-stroke-color:rgba(13,43,96,0.2)]">{team.shortCode}</span>
              <div className="space-y-3.5">
                {/* Team Top Row */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-3">
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <div className="w-12 h-12 xs:w-14 xs:h-14 sm:w-16 sm:h-16 rounded-none overflow-hidden border-2 border-black/10 dark:border-white/10 shadow-lg bg-[var(--kreeda-surface-elevated)] flex-shrink-0">
                      {team.crestImage ? (
                        <img src={team.crestImage} alt={team.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-bebas text-xl font-bold text-[var(--kreeda-text-primary)]">
                          {team.shortCode}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] xs:text-[11px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-none bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-[var(--kreeda-text-primary)]">
                        {team.state}
                      </span>
                      <h2 className="font-bebas text-lg xs:text-xl sm:text-2xl text-[var(--kreeda-text-primary)] mt-1 leading-tight break-words">
                        {team.name}
                      </h2>
                      <div className="text-[11px] xs:text-xs text-accent-ink italic font-semibold mt-0.5 break-words">
                        "{team.tagline}"
                      </div>
                    </div>
                  </div>

                  <div className="sm:text-right sm:flex-shrink-0 flex sm:block items-center gap-2">
                    <span className="text-[10px] xs:text-[11px] text-[var(--kreeda-text-muted)] block font-medium">Regional Hub:</span>
                    <span className="text-xs sm:text-sm font-bold text-accent-ink flex items-center sm:justify-end gap-1 sm:mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-accent-ink" />
                      {team.hub}
                    </span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-[var(--kreeda-text-secondary)] leading-relaxed line-clamp-3 sm:line-clamp-none">
                  {team.description}
                </p>

                {/* Metadata Grid */}
                <div className="grid grid-cols-2 gap-2.5 p-3.5 rounded-none bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-xs">
                  <div>
                    <span className="text-[var(--kreeda-text-muted)] block text-[11px]">Official Zone:</span>
                    <span className="text-[var(--kreeda-text-primary)] font-bold">{team.zone}</span>
                  </div>
                  <div>
                    <span className="text-[var(--kreeda-text-muted)] block text-[11px]">Team Captain:</span>
                    <span className="text-accent-ink font-bold">{captain}</span>
                  </div>
                  <div>
                    <span className="text-[var(--kreeda-text-muted)] block text-[11px]">Team Mentor:</span>
                    <span className="text-[var(--kreeda-text-primary)] font-medium">{team.mentor}</span>
                  </div>
                  <div>
                    <span className="text-[var(--kreeda-text-muted)] block text-xs">Head Coach:</span>
                    <span className="text-[var(--kreeda-text-primary)] font-medium">{team.headCoach}</span>
                  </div>
                </div>

                {/* Catchment Preview */}
                <div>
                  <div className="text-xs font-bold text-accent-ink uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span>Mapped Catchment Districts ({team.catchmentDistricts.length})</span>
                    <span className="text-[var(--kreeda-text-muted)] text-xs font-normal">DPR Tables 19 &amp; 20</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {team.catchmentDistricts.map((d) => (
                      <span
                        key={d}
                        className="px-2.5 py-1 rounded-none bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-xs font-semibold text-[var(--kreeda-text-secondary)]"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="pt-3.5 border-t border-black/10 dark:border-white/10 flex flex-col xs:flex-row items-stretch xs:items-center justify-between gap-2.5 sm:gap-3">
                <button
                  onClick={() => setSelectedFranchise(team)}
                  className="w-full xs:flex-1 py-2.5 sm:py-3 px-3 sm:px-4 rounded-none bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[var(--kreeda-text-primary)] font-bebas text-sm sm:text-base uppercase tracking-wider font-bold flex items-center justify-center gap-2 border border-black/10 dark:border-white/10 transition btn-tactile whitespace-nowrap"
                >
                  <Users className="w-4 h-4 text-accent-ink" />
                  <span>View Full Squad Roster</span>
                </button>

                <button
                  onClick={() => setCurrentPage('register-player')}
                  className="w-full xs:w-auto py-2.5 sm:py-3 px-4 sm:px-5 rounded-none bg-accent text-white font-bebas text-sm sm:text-base uppercase tracking-wider font-black flex items-center justify-center gap-1.5 btn-tactile whitespace-nowrap"
                >
                  <UserPlus className="w-4 h-4 text-white" />
                  <span>Apply for Trials</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <FranchiseOwnershipSection />

    </div>
  );
};
