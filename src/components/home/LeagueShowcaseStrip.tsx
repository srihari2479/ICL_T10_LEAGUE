import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

const SEASON_PILLARS = [
  {
    tag: 'OFFICIAL IDENTITY',
    title: 'ICL T10 · SEASON 1',
    subtitle: 'Ten explosive overs under floodlights across Andhra Pradesh & Telangana.',
    img: '/assets/icl/banners/announcement.webp',
    to: '/about',
  },
  {
    tag: 'MATCHDAY INTENSITY',
    title: 'FLOODLIGHT STADIUMS',
    subtitle: '31 high-voltage clashes engineered for broadcast precision and crowd roar.',
    img: '/assets/icl/banners/about-us-BG-image.webp',
    to: '/fixtures',
  },
  {
    tag: 'PLAYER AUCTION & DRAFT',
    title: 'FRANCHISE WAR ROOM',
    subtitle: 'Balanced auction purses assembling verified district talent into squads.',
    img: '/assets/icl/banners/season-1.webp',
    to: '/teams',
  },
  {
    tag: 'WORLD-CLASS VENUES',
    title: 'REGIONAL STADIUM HUBS',
    subtitle: 'International-grade daylight & night wickets powered by Kreeda telemetry.',
    img: '/assets/icl/banners/tennis-league-stadium.webp',
    to: '/districts',
  },
];

const OWNERSHIP_BENEFITS = [
  {
    icon: '/assets/icl/icons/trophy.webp',
    title: 'Championship Prestige',
    desc: 'Compete for the ₹1 Cr prize pool & ICL Winged Gold Trophy.',
  },
  {
    icon: '/assets/icl/icons/wallet.webp',
    title: 'Structured Purse',
    desc: 'Transparent auction draft wallet & salary cap governance.',
  },
  {
    icon: '/assets/icl/icons/star.webp',
    title: 'Creator & Star Reach',
    desc: 'Dedicated franchise digital creators & matchday spotlight.',
  },
  {
    icon: '/assets/icl/icons/location.webp',
    title: 'Regional Catchment',
    desc: 'Dedicated scouting pipeline from 45+ mapped Telugu districts.',
  },
];

const CITY_JERSEYS = [
  'Hyderabad', 'Visakhapatnam', 'Vijayawada', 'Warangal', 'Guntur', 'Tirupati',
  'Amaravati', 'Karimnagar', 'Khammam', 'Nalgonda', 'Nizamabad',
].map((city) => ({ city, img: `/assets/icl/team_sponsorship/${city.toLowerCase()}.png` }))
  .concat([{ city: 'Your City', img: '/assets/icl/team_sponsorship/your-city.png' }]);

export const LeagueShowcaseStrip: React.FC = () => {
  return (
    <section className="relative overflow-hidden py-12 sm:py-16 w-full px-4 sm:px-8 lg:px-12 xl:px-16 border-b border-black/10 dark:border-white/10 bg-[var(--kreeda-bg)] transition-colors duration-200">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FF5500] mb-1">
              <Sparkles className="w-4 h-4 text-[#F59E0B]" />
              <span>SEASON 1 BROADCAST VISUAL SUITE</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-bebas tracking-wide text-[var(--kreeda-text-primary)]">
              THE OFFICIAL <span className="text-[#FF5500]">ICL T10</span> ECOSYSTEM
            </h2>
          </div>

          <Link
            to="/sponsors"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#FF5500] hover:text-[#FF661A] transition"
          >
            <span>Explore Commercial &amp; Kit Rights</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 4 Broadcast Pillar Cards (0px sharp geometry) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SEASON_PILLARS.map((item) => (
            <Link
              key={item.title}
              to={item.to}
              className="group rounded-none border border-black/10 dark:border-white/10 bg-[var(--kreeda-surface)] overflow-hidden flex flex-col justify-between transition-all duration-200 hover:border-[#FF5500] shadow-sm dark:shadow-tactile"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A0F1D]">
                <img
                  src={item.img}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-none bg-[#FF5500] text-white text-[10px] font-extrabold uppercase tracking-widest">
                  {item.tag}
                </span>
              </div>
              <div className="p-4 space-y-1.5">
                <h3 className="font-bebas text-xl tracking-wide text-[var(--kreeda-text-primary)] group-hover:text-[#FF5500] transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-[var(--kreeda-text-secondary)] leading-relaxed">
                  {item.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* 4 Ownership & League Value Icons Strip (mirrored from tat10 own-franchise benefits) */}
        <div className="keep-dark relative overflow-hidden rounded-none border border-black/10 dark:border-white/10 bg-[#0A0F1D] text-white p-6 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20 bg-cover bg-center"
            style={{ backgroundImage: "url('/assets/icl/banners/own-cricket-franchise-bg.webp')" }}
          />
          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {OWNERSHIP_BENEFITS.map((b) => (
              <div key={b.title} className="flex items-start gap-3.5 border border-white/10 bg-white/[0.04] p-4 rounded-none">
                <img src={b.icon} alt={b.title} className="w-10 h-10 object-contain shrink-0" />
                <div>
                  <div className="font-bebas text-lg tracking-wide text-[#FBBF24]">{b.title}</div>
                  <p className="text-xs text-slate-300 leading-relaxed mt-0.5">{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Official Orange Regional Kits Strip */}
        <div className="rounded-none border border-black/10 dark:border-white/10 bg-[var(--kreeda-surface)] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-[#FF5500]">
                OFFICIAL MATCHDAY KITS
              </div>
              <h3 className="font-bebas text-2xl tracking-wide text-[var(--kreeda-text-primary)]">
                ICL T10 ORANGE EDITION REGIONAL JERSEYS
              </h3>
            </div>
            <Link
              to="/teams"
              className="text-xs font-bold uppercase tracking-wider text-[var(--kreeda-text-secondary)] hover:text-[#FF5500] flex items-center gap-1"
            >
              <span>View All 8 Franchises</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 xs:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
            {CITY_JERSEYS.map((kit) => (
              <div
                key={kit.city}
                className="rounded-none border border-black/10 dark:border-white/10 bg-[var(--kreeda-bg)] p-3 flex flex-col items-center gap-2 hover:border-[#FF5500] transition-colors"
              >
                <img
                  src={kit.img}
                  alt={`ICL T10 ${kit.city} Jersey`}
                  className="h-32 sm:h-36 w-auto object-contain"
                />
                <span className="font-bebas text-base tracking-wider text-[var(--kreeda-text-primary)] uppercase">
                  {kit.city}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
