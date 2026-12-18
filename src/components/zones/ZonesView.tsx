import React, { useState } from 'react';
import { PageHero } from '../ui/Section';
import { DistrictSearchTool } from './DistrictSearchTool';
import { ZoneCatchmentMatrix } from './ZoneCatchmentMatrix';
import { MapPin, Search, Grid } from 'lucide-react';

export const ZonesView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'SEARCH' | 'MATRIX'>('SEARCH');

  return (
    <div className="w-full pt-0 pb-10 sm:pb-14 px-2.5 xs:px-4 sm:px-8 lg:px-12 xl:px-16 space-y-6 sm:space-y-8 pb-8 sm:pb-12">
      
      <PageHero title="ZONES &amp; DISTRICT CATCHMENTS" description="Locate your native or permanent residence district to discover your assigned franchise, regional hub, and open trial location." watermark="DISTRICTS" image="/assets/media_open_trials_hub.jpg" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-5">

        {/* View Switcher Pills */}
        <div className="w-full sm:w-auto grid grid-cols-2 sm:flex items-center gap-1 p-1 rounded-none sm:rounded-none bg-[var(--kreeda-surface)] border border-black/10 dark:border-white/15 self-start md:self-auto shadow-sm">
          <button
            onClick={() => setActiveTab('SEARCH')}
            className={`px-2.5 xs:px-4 py-2 rounded-none sm:rounded-none text-[11px] xs:text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 xs:gap-2 btn-tactile whitespace-nowrap ${
              activeTab === 'SEARCH'
                ? 'bg-accent text-white font-black'
                : 'text-[var(--kreeda-text-secondary)] hover:text-[var(--kreeda-text-primary)] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>District Search</span>
          </button>

          <button
            onClick={() => setActiveTab('MATRIX')}
            className={`px-2.5 xs:px-4 py-2 rounded-none sm:rounded-none text-[11px] xs:text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 xs:gap-2 btn-tactile whitespace-nowrap ${
              activeTab === 'MATRIX'
                ? 'bg-accent text-white font-black'
                : 'text-[var(--kreeda-text-secondary)] hover:text-[var(--kreeda-text-primary)] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            <Grid className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Catchment Matrix</span>
          </button>
        </div>
      </div>

      {/* Regional hubs: two compact banner cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { img: '/assets/icl/venues/city-stadium.webp', glyph: '/assets/icl/venues/charminar.webp', kicker: 'Telangana hub', title: 'Hyderabad and metropolitan circuits', alt: 'Hyderabad skyline' },
          { img: '/assets/icl/venues/krishna-river.webp', glyph: '/assets/icl/venues/buddha.webp', kicker: 'Andhra Pradesh hub', title: 'Amaravati, Vijayawada and the coastal belt', alt: 'Amaravati riverfront' },
        ].map((h) => (
          <div key={h.title} className="img-night group relative h-36 sm:h-40 border border-[var(--kreeda-border)]">
            <img src={h.img} alt={h.alt} className="absolute inset-0 h-full w-full object-cover" />
            <img src={h.glyph} alt="" aria-hidden="true" className="absolute right-3 bottom-0 z-10 h-24 opacity-40 pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-5">
              <div className="text-sm font-semibold text-accent-ink">{h.kicker}</div>
              <div className="font-bebas text-2xl sm:text-3xl leading-none tracking-wide text-white">{h.title}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Render selected view */}
      {activeTab === 'SEARCH' ? <DistrictSearchTool /> : <ZoneCatchmentMatrix />}

    </div>
  );
};
