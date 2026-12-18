import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FAQ_DATA } from '../../data/faqData';
import { ArrowRight, ChevronDown, HelpCircle, MapPin, Phone, Mail } from 'lucide-react';

export const HostCitiesAndFaqBand: React.FC = () => {
  const [openId, setOpenId] = useState<string>(FAQ_DATA[0].id);

  return (
    <>
      {/* Host Cities Showcase (2 States · 1 League, mirrored from tat10 host-cities) */}
      <section className="py-12 sm:py-16 w-full px-4 sm:px-8 lg:px-12 xl:px-16 border-b border-black/10 dark:border-white/10 bg-[var(--kreeda-bg)] transition-colors duration-200">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="block h-1 w-12 bg-accent mb-3" aria-hidden="true" />
              <h2 className="font-bebas text-3xl sm:text-4xl lg:text-5xl leading-[1.05] tracking-wide text-[var(--kreeda-text-primary)]">
                HOST STADIUM CITIES: <span className="text-accent-ink">TELANGANA &amp; ANDHRA</span>
              </h2>
            </div>
            <Link
              to="/districts"
              className="px-5 py-2.5 rounded-none border border-black/15 dark:border-white/15 bg-[var(--kreeda-surface)] hover:border-accent text-xs sm:text-sm font-bold uppercase tracking-wider text-[var(--kreeda-text-primary)] inline-flex items-center gap-2 self-start sm:self-auto"
            >
              <span>Explore Venues &amp; Districts</span>
              <ArrowRight className="w-4 h-4 text-accent-ink" />
            </Link>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link
              to="/districts"
              className="group relative rounded-none overflow-hidden border border-black/10 dark:border-white/15 bg-[#0A0F1D]"
            >
              <img
                src="/assets/icl/banners/hyderabad.webp"
                alt="Hyderabad Floodlight Cricket Hub"
                className="w-full h-64 sm:h-80 object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6">
                <div className="text-sm font-semibold text-accent-ink">Telangana Hub</div>
                <div className="font-bebas text-3xl text-white tracking-wide">HYDERABAD · UPPAL STADIUM</div>
                <p className="text-xs text-slate-300 mt-1">Grand Finale venue &amp; Telangana 4-franchise catchment nexus.</p>
              </div>
            </Link>

            <Link
              to="/districts"
              className="group relative rounded-none overflow-hidden border border-black/10 dark:border-white/15 bg-[#0A0F1D]"
            >
              <img
                src="/assets/icl/banners/amaravati.webp"
                alt="Amaravati Coastal Cricket Hub"
                className="w-full h-64 sm:h-80 object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6">
                <div className="text-sm font-semibold text-accent-ink">Andhra Pradesh Hub</div>
                <div className="font-bebas text-3xl text-white tracking-wide">AMARAVATI · VIZAG CORRIDOR</div>
                <p className="text-xs text-slate-300 mt-1">Mangalagiri ACA &amp; ACA-VDCA Visakhapatnam coastal arenas.</p>
              </div>
            </Link>

            {/* Center 2 States 1 League Sharp Emblem on Desktop */}
            <div className="hidden md:flex absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-28 h-28 rounded-none border-2 border-accent bg-[#0A0F1D]/95 backdrop-blur-md flex-col items-center justify-center text-center shadow-2xl pointer-events-none">
              <span className="font-bebas text-2xl text-accent-ink leading-none">2 STATES</span>
              <span className="text-[10px] font-bold tracking-widest text-white uppercase mt-0.5">1 LEAGUE</span>
            </div>
          </div>
        </div>
      </section>

      {/* Single-Open Home FAQ Accordion (mirrored from tat10 faq) */}
      <section className="py-12 sm:py-16 w-full px-4 sm:px-8 lg:px-12 xl:px-16 border-b border-black/10 dark:border-white/10 bg-[var(--kreeda-surface)]/40 transition-colors duration-200">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-5 space-y-4">
            <span className="block h-1 w-12 bg-accent mb-3" aria-hidden="true" />
            <h2 className="font-bebas text-3xl sm:text-4xl lg:text-5xl leading-[1.05] tracking-wide text-[var(--kreeda-text-primary)]">
              EVERYTHING YOU NEED TO KNOW
            </h2>
            <p className="text-xs sm:text-sm text-[var(--kreeda-text-secondary)] leading-relaxed">
              Verified governance answers for player trials, catchment district verification, Kreeda App integration, and digital E-Tickets.
            </p>
            <div className="pt-2 space-y-2 text-xs text-[var(--kreeda-text-secondary)]">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-accent-ink" />
                <span>operations@iclt10cricket.com</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-accent-ink" />
                <span>Hyderabad &amp; Vizag Secretariat Support</span>
              </div>
            </div>
            <Link
              to="/help"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent-ink hover:text-accent-ink pt-1"
            >
              <span>Visit Complete Helpdesk</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-7 space-y-2.5">
            {FAQ_DATA.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div
                  key={item.id}
                  className={`rounded-none border transition-colors ${
                    isOpen
                      ? 'border-accent bg-[var(--kreeda-surface)]'
                      : 'border-black/10 dark:border-white/10 bg-[var(--kreeda-surface)]/80'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? '' : item.id)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="font-bold text-xs sm:text-sm text-[var(--kreeda-text-primary)]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-accent-ink shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 pt-1 border-t border-black/10 dark:border-white/10 text-xs sm:text-sm text-[var(--kreeda-text-secondary)] leading-relaxed">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Closing Broadcast CTA Band over footer-cta-bg */}
      <section className="relative overflow-hidden bg-[#050814] text-white py-14 sm:py-20 px-4 sm:px-8 lg:px-12 border-b border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35 bg-cover bg-center"
          style={{ backgroundImage: "url('/assets/icl/banners/footer-cta-bg.webp')" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050814] via-[#050814]/75 to-[#050814]/90"
        />

        <div className="relative max-w-4xl mx-auto text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-none bg-accent/20 border border-accent/40 text-accent-ink text-xs font-bold uppercase tracking-widest">
            <span>JOIN SEASON 1 · ICL T10 · INFLUENCER CRICKET LEAGUE</span>
          </div>
          <h2 className="font-bebas text-4xl sm:text-6xl tracking-wide text-white leading-[0.95]">
            STEP ONTO THE FIELD OR SPONSOR THE ROAR
          </h2>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Whether you are trialing for a franchise jersey, partnering with a city club, or booking stadium VIP hospitality, Season 1 starts here.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/register-player"
              className="px-6 py-3 rounded-none bg-accent hover:bg-accent-hover text-white font-bold text-xs sm:text-sm uppercase tracking-wider inline-flex items-center gap-2 btn-tactile"
            >
              <span>Register for Trials</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/sponsors"
              className="px-6 py-3 rounded-none border border-white/25 bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm uppercase tracking-wider inline-flex items-center gap-2"
            >
              <span>Explore Sponsorships</span>
            </Link>
            <Link
              to="/tracker"
              className="px-6 py-3 rounded-none border border-accent/40 bg-accent/15 hover:bg-accent/25 text-accent-ink font-bold text-xs sm:text-sm uppercase tracking-wider inline-flex items-center gap-2"
            >
              <span>Track Application</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
