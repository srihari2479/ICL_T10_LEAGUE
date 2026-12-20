import React from 'react';
import { useApp } from '../../context/AppContext';
import { usePartners } from '../../hooks/useLeagueData';
import type { Partner } from '../../types';
import { Award, ChevronRight } from "lucide-react";

export const SponsorsStrip: React.FC = () => {
  const { setCurrentPage, theme } = useApp();
  const { items: partners } = usePartners();

  return (
    <section className="world-light-alt grid-fx relative overflow-hidden w-full border-b border-[var(--kreeda-border-subtle)] px-4 sm:px-8 lg:px-12 xl:px-16 py-14 sm:py-20">
      <div data-reveal="fade" className="mx-auto w-full max-w-7xl space-y-8">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="block h-1 w-12 bg-accent mb-3" aria-hidden="true" />
            <h2 className="font-bebas text-4xl sm:text-5xl lg:text-6xl leading-[0.98] tracking-wide text-[var(--kreeda-text-primary)]">
              OFFICIAL PARTNERS &amp; SPONSORS
            </h2>
          </div>

          <button
            onClick={() => setCurrentPage('sponsors')}
            className="text-xs sm:text-sm font-bold text-accent-ink hover:text-accent-ink flex items-center gap-1.5 transition self-start md:self-auto uppercase tracking-wider"
          >
            <span>Partner With Us</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {(() => {
          const logoFor = (p: Partner) =>
            theme === 'dark' ? p.logoDarkUrl : (p.logoUrl || p.logoDarkUrl);
          const title = partners.find((p) => p.tier === 'Title Partner');
          const others = partners.filter((p) => p.tier !== 'Title Partner');
          return (
            <>
              {title && (
                <button
                  onClick={() => setCurrentPage('sponsors')}
                  data-reveal="rise-lg"
                  className="group w-full text-left relative overflow-hidden rounded-none border-2 border-accent/40 hover:border-accent arena adaptive p-6 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-5 shadow-md hover:shadow-orange-glow transition-all duration-200"
                >
                  <div className="space-y-1.5 text-center sm:text-left">
                    <span className="inline-block px-3 py-1 bg-accent text-white text-[11px] font-extrabold uppercase tracking-widest">
                      {title.tier}
                    </span>
                    <div className="font-bebas text-2xl sm:text-3xl tracking-wide text-[var(--kreeda-text-primary)] group-hover:text-accent-ink transition-colors">
                      {title.name}
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--kreeda-text-secondary)] max-w-xl">{title.tagline}</p>
                  </div>
                  {(title.logoDarkUrl || logoFor(title)) && (
                    <img src={logoFor(title) || title.logoDarkUrl} alt={title.name} className="h-14 sm:h-20 w-auto max-w-full sm:max-w-[280px] object-contain group-hover:scale-105 transition-transform duration-200" />
                  )}
                </button>
              )}

              <div data-stagger className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
                {others.map((partner) => (
                  <div
                    key={partner.id}
                    data-reveal="pop"
                    onClick={() => setCurrentPage('sponsors')}
                    className="glass-card-interactive px-3 py-4 min-h-[170px] text-center flex flex-col items-center justify-between cursor-pointer group shadow-md border border-black/10 dark:border-white/10 rounded-none hover:border-accent/60 hover:shadow-orange-glow transition-all duration-200"
                  >
                    <div className="h-16 flex items-center justify-center w-full px-1 overflow-hidden">
                      {logoFor(partner) ? (
                        <img src={logoFor(partner)} alt={partner.name} className="h-12 max-h-12 max-w-full w-auto object-contain group-hover:scale-105 transition-transform duration-200" />
                      ) : (
                        <span className="text-3xl">{partner.logo}</span>
                      )}
                    </div>
                    <div className="w-full pt-2">
                      <div className="inline-block px-2 py-0.5 bg-accent/10 text-[10px] sm:text-[10.5px] uppercase font-bold tracking-wider text-accent-ink">
                        {partner.tier}
                      </div>
                      <div className="text-xs sm:text-[13px] font-bold text-[var(--kreeda-text-primary)] mt-1.5 leading-tight group-hover:text-accent-ink transition">
                        {partner.name}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          );
        })()}

      </div>
    </section>
  );
};
