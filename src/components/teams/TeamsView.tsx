import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { FRANCHISES_DATA } from '../../data/franchisesData';
import { Shield, MapPin, Users, UserPlus } from "lucide-react";
import { FranchiseOwnershipSection } from './FranchiseOwnershipSection';

export const TeamsView: React.FC = () => {
  const { setSelectedFranchise, setCurrentPage } = useApp();
  const [selectedState, setSelectedState] = useState<'ALL' | 'Andhra Pradesh' | 'Telangana'>('ALL');

  const filteredTeams = FRANCHISES_DATA.filter((team) => {
    if (selectedState === 'ALL') return true;
    return team.state === selectedState;
  });

  return (
    <div className="w-full py-6 sm:py-14 px-2.5 xs:px-4 sm:px-8 lg:px-12 xl:px-16 space-y-6 sm:space-y-10 pb-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-5">
        <div>
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-widest text-[#FF5500] mb-1">
            <Shield className="w-4 h-4 text-[#F59E0B]" />
            <span>The 8 Regional Contenders</span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bebas text-[var(--kreeda-text-primary)] tracking-wide">
            FRANCHISES &amp; SQUAD ROSTERS
          </h1>
          <p className="text-xs sm:text-sm md:text-base text-[var(--kreeda-text-secondary)] mt-1 max-w-2xl leading-relaxed">
            Representing the proud sporting culture of Andhra Pradesh and Telangana. Explore team identities, home stadiums, mentors, and squads.
          </p>
        </div>

        {/* State Filter Pills */}
        <div className="w-full sm:w-auto grid grid-cols-3 sm:flex items-center gap-1 p-1 rounded-none sm:rounded-none bg-[var(--kreeda-surface)] border border-black/10 dark:border-white/15 self-start md:self-auto shadow-sm">
          {(['ALL', 'Andhra Pradesh', 'Telangana'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setSelectedState(tab)}
              className={`px-2 xs:px-3 sm:px-4 py-1.5 sm:py-2 rounded-none sm:rounded-none text-[11px] xs:text-xs font-bold transition-all text-center justify-center whitespace-nowrap btn-tactile ${
                selectedState === tab
                  ? 'bg-gradient-to-r from-[#FF5500] to-[#FF661A] text-white font-black shadow-orange-glow'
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
              className="glass-card p-3.5 xs:p-5 sm:p-6 flex flex-col justify-between space-y-4 border-2 border-black/10 dark:border-white/10 hover:border-[#FF5500]/50 transition-all duration-300 relative overflow-hidden shadow-sm dark:shadow-tactile"
            >
              <div 
                className="absolute top-0 left-0 right-0 h-1.5" 
                style={{ backgroundColor: team.primaryColor }}
              />

              <div className="space-y-3.5">
                {/* Team Top Row */}
                <div className="flex flex-col xs:flex-row xs:items-start justify-between gap-2 xs:gap-3">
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
                      <div className="text-[11px] xs:text-xs text-[#FF5500] italic font-semibold mt-0.5 break-words">
                        "{team.tagline}"
                      </div>
                    </div>
                  </div>

                  <div className="xs:text-right flex-shrink-0 flex xs:block items-center gap-2">
                    <span className="text-[10px] xs:text-[11px] text-[var(--kreeda-text-muted)] block font-medium">Regional Hub:</span>
                    <span className="text-xs sm:text-sm font-bold text-[#F59E0B] flex items-center xs:justify-end gap-1 xs:mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-[#FF5500]" />
                      {team.hub}
                    </span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs sm:text-sm text-[var(--kreeda-text-secondary)] leading-relaxed">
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
                    <span className="text-[#F59E0B] font-bold">{captain}</span>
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
                  <div className="text-xs font-bold text-[#FF5500] uppercase tracking-wider mb-2 flex items-center justify-between">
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
                  <Users className="w-4 h-4 text-[#F59E0B]" />
                  <span>View Full Squad Roster</span>
                </button>

                <button
                  onClick={() => setCurrentPage('register-player')}
                  className="w-full xs:w-auto py-2.5 sm:py-3 px-4 sm:px-5 rounded-none bg-gradient-to-r from-[#FF5500] to-[#FF661A] text-white font-bebas text-sm sm:text-base uppercase tracking-wider font-black flex items-center justify-center gap-1.5 shadow-orange-glow btn-tactile whitespace-nowrap"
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
