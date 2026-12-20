import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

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
    desc: 'Dedicated scouting pipeline from 54 mapped Telugu districts.',
  },
];

const KITS = [
  { slug: 'hyderabad', city: 'Hyderabad', state: 'Telangana' },
  { slug: 'warangal', city: 'Warangal', state: 'Telangana' },
  { slug: 'nizamabad', city: 'Nizamabad', state: 'Telangana' },
  { slug: 'karimnagar', city: 'Karimnagar', state: 'Telangana' },
  { slug: 'visakhapatnam', city: 'Visakhapatnam', state: 'Andhra Pradesh' },
  { slug: 'amaravati', city: 'Amaravati', state: 'Andhra Pradesh' },
  { slug: 'vijayawada', city: 'Vijayawada', state: 'Andhra Pradesh' },
  { slug: 'tirupati', city: 'Tirupati', state: 'Andhra Pradesh' },
];

export const LeagueShowcaseStrip: React.FC = () => {
  return (
    <section className="world-light-alt grid-fx relative overflow-hidden w-full border-b border-[var(--kreeda-border-subtle)] px-4 sm:px-8 lg:px-12 xl:px-16 py-14 sm:py-20 lg:py-24">
      <span aria-hidden="true" className="watermark right-[-2%] top-6 hidden sm:block">WORLD</span>
      <div data-reveal="fade" className="max-w-7xl mx-auto space-y-12">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="block h-1 w-12 bg-accent mb-3" aria-hidden="true" />
            <h2 className="font-bebas text-4xl sm:text-5xl lg:text-6xl leading-[0.98] tracking-wide text-[var(--kreeda-text-primary)]">
              THE OFFICIAL <span className="text-accent-ink">ICL T10</span> ECOSYSTEM
            </h2>
          </div>

          <Link
            to="/sponsors"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-accent-ink hover:text-accent-ink transition"
          >
            <span>Explore Commercial &amp; Kit Rights</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 4 Broadcast Pillar Cards (0px sharp geometry) */}
        <div data-stagger className="flex sm:grid overflow-x-auto sm:overflow-visible snap-x snap-mandatory sm:snap-none -mx-4 px-4 sm:mx-0 sm:px-0 pb-3 sm:pb-0 no-scrollbar sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {SEASON_PILLARS.map((item) => (
            <Link
              key={item.title}
              to={item.to}
              data-reveal="wipe"
              className="keep-dark group relative shrink-0 w-[80%] snap-start sm:w-auto overflow-hidden bg-[#0A0F1D] min-h-[18rem] sm:min-h-[20rem] flex flex-col justify-end border border-black/10 hover:border-accent transition-colors"
            >
              <img src={item.img} alt="" className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 group-hover:opacity-100 transition duration-700" />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/55 to-transparent" />
              <div className="relative p-5 space-y-2">
                <span className="inline-block px-2 py-0.5 bg-accent text-[#070B14] text-xs font-bold">{item.tag}</span>
                <h3 className="font-bebas text-3xl leading-[0.95] tracking-wide text-white">{item.title}</h3>
                <p className="text-xs text-slate-200 leading-relaxed">{item.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* 4 Ownership & League Value Icons Strip (mirrored from tat10 own-franchise benefits) */}
        <div className="arena adaptive grid-fx relative overflow-hidden text-white p-6 sm:p-10 lg:mt-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20 bg-cover bg-center [html.light_&]:hidden"
            style={{ backgroundImage: "url('/assets/icl/banners/own-cricket-franchise-bg.webp')" }}
          />
          <div data-stagger className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {OWNERSHIP_BENEFITS.map((b) => (
              <div key={b.title} data-reveal="rise" className="flex items-start gap-3.5 border border-white/10 bg-white/[0.04] [html.light_&]:!bg-white [html.light_&]:border-[rgba(13,43,96,0.16)] [html.light_&]:shadow-[0_12px_28px_-20px_rgba(13,43,96,0.4)] p-4 rounded-none">
                <img src={b.icon} alt={b.title} className="w-10 h-10 object-contain shrink-0 [html.light_&]:brightness-0 [html.light_&]:opacity-80" />
                <div>
                  <div className="font-bebas text-lg tracking-wide text-accent-ink">{b.title}</div>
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
              <div className="text-sm font-semibold text-accent-ink">
                Official matchday kits
              </div>
              <h3 className="font-bebas text-2xl tracking-wide text-[var(--kreeda-text-primary)]">
                THE 8 FRANCHISE JERSEYS
              </h3>
            </div>
            <Link
              to="/teams"
              className="text-xs font-bold uppercase tracking-wider text-[var(--kreeda-text-secondary)] hover:text-accent-ink flex items-center gap-1"
            >
              <span>View All 8 Franchises</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div data-stagger className="flex sm:grid overflow-x-auto sm:overflow-visible snap-x snap-mandatory sm:snap-none -mx-4 px-4 sm:mx-0 sm:px-0 pb-3 sm:pb-0 no-scrollbar sm:grid-cols-4 gap-3.5">
            {KITS.map((k) => (
              <Link
                key={k.slug}
                to="/teams"
                data-reveal="pop"
                className="group shrink-0 w-[44%] snap-start sm:w-auto border border-[var(--kreeda-border)] bg-[var(--kreeda-bg)] p-3 flex flex-col items-center gap-2 hover:border-accent transition-colors"
              >
                <img
                  src={`/assets/icl/team_sponsorship/${k.slug}.webp`}
                  alt={`ICL T10 ${k.city} jersey`}
                  className="h-32 sm:h-40 w-auto object-contain group-hover:-translate-y-1 transition-transform duration-300"
                />
                <span className="text-center">
                  <span className="block text-sm font-semibold text-[var(--kreeda-text-secondary)]">{k.state}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
