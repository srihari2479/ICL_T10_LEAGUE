import React from 'react';
import { useApp } from '../../context/AppContext';
import { PARTNERS_DATA } from '../../data/sponsorsData';
import { Award, ChevronRight } from "lucide-react";

export const SponsorsStrip: React.FC = () => {
  const { setCurrentPage, theme } = useApp();

  return (
    <section className="py-10 sm:py-14 w-full px-4 sm:px-8 lg:px-12 xl:px-16 border-b border-black/10 dark:border-white/10 transition-colors duration-200">
      <div className="w-full space-y-6">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-widest text-[#FF5500] mb-1">
              <Award className="w-4 h-4 text-[#F59E0B]" />
              <span>Commercial Ecosystem</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bebas text-[var(--kreeda-text-primary)] tracking-wide">
              OFFICIAL PARTNERS &amp; SPONSORS
            </h2>
          </div>

          <button
            onClick={() => setCurrentPage('sponsors')}
            className="text-xs sm:text-sm font-bold text-[#FF5500] hover:text-[#FF661A] flex items-center gap-1.5 transition self-start md:self-auto uppercase tracking-wider"
          >
            <span>Partner With Us</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {(() => {
          const logoFor = (p: (typeof PARTNERS_DATA)[number]) =>
            theme === 'dark' ? p.logoDarkUrl : (p.logoUrl || p.logoDarkUrl);
          const title = PARTNERS_DATA.find((p) => p.tier === 'Title Partner');
          const others = PARTNERS_DATA.filter((p) => p.tier !== 'Title Partner');
          return (
            <>
              {title && (
                <button
                  onClick={() => setCurrentPage('sponsors')}
                  className="group w-full text-left relative overflow-hidden rounded-none border-2 border-[#FF5500]/40 hover:border-[#FF5500] bg-[var(--kreeda-surface)] bg-[radial-gradient(ellipse_at_right,rgba(255,85,0,0.16),transparent_60%)] p-5 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-5 shadow-md hover:shadow-orange-glow transition-all duration-200"
                >
                  <div className="space-y-1.5 text-center sm:text-left">
                    <span className="inline-block px-3 py-1 bg-[#FF5500] text-white text-[11px] font-extrabold uppercase tracking-widest">
                      {title.tier}
                    </span>
                    <div className="font-bebas text-2xl sm:text-3xl tracking-wide text-[var(--kreeda-text-primary)] group-hover:text-[#FF5500] transition-colors">
                      {title.name}
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--kreeda-text-secondary)] max-w-xl">{title.tagline}</p>
                  </div>
                  {logoFor(title) && (
                    <img src={logoFor(title)} alt={title.name} className="h-14 sm:h-20 w-auto max-w-full sm:max-w-[280px] object-contain group-hover:scale-105 transition-transform duration-200" />
                  )}
                </button>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
                {others.map((partner) => (
                  <div
                    key={partner.id}
                    onClick={() => setCurrentPage('sponsors')}
                    className="glass-card-interactive px-3 py-4 min-h-[170px] text-center flex flex-col items-center justify-between cursor-pointer group shadow-md border border-black/10 dark:border-white/10 border-t-4 border-t-[#FF5500] rounded-none hover:border-[#FF5500]/60 hover:shadow-orange-glow transition-all duration-200"
                  >
                    <div className="h-16 flex items-center justify-center w-full px-1 overflow-hidden">
                      {logoFor(partner) ? (
                        <img src={logoFor(partner)} alt={partner.name} className="h-12 max-h-12 max-w-full w-auto object-contain group-hover:scale-105 transition-transform duration-200" />
                      ) : (
                        <span className="text-3xl">{partner.logo}</span>
                      )}
                    </div>
                    <div className="w-full pt-2">
                      <div className="inline-block px-2 py-0.5 bg-[#FF5500]/10 text-[10px] sm:text-[10.5px] uppercase font-bold tracking-wider text-[#FF5500]">
                        {partner.tier}
                      </div>
                      <div className="text-xs sm:text-[13px] font-bold text-[var(--kreeda-text-primary)] mt-1.5 leading-tight group-hover:text-[#FF5500] transition">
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
