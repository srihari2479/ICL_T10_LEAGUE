import React from 'react';
import { useApp } from '../../context/AppContext';
import { ArrowRight, Check } from 'lucide-react';

const F = '/assets/icl/franchises/';

const PACKAGE_ITEMS = [
  {
    title: 'Team Setup',
    desc: 'Squad of 16, head coach, support staff and a league-managed operations desk.',
    img: F + 'team-setup-image-expanded.webp',
  },
  {
    title: 'Auction Wallet',
    desc: 'A transparent auction purse with salary-cap governance and live draft control.',
    img: F + 'auction-wallet-image.webp',
  },
  {
    title: 'Celebrity Association',
    desc: 'A regional film or sports icon attached to your franchise for fan reach.',
    img: F + 'celebrity-association-image_-expanded.webp',
  },
  {
    title: 'Branding & Identity',
    desc: 'Logo, colours, kit design and matchday graphics built with the league brand team.',
    img: F + 'branding-identity-image-expand.webp',
  },
  {
    title: 'Venue & Hospitality',
    desc: 'Home-match hospitality boxes, owner lounges and stadium activation rights.',
    img: F + 'venues-hospitatlity-image.webp',
  },
  {
    title: 'Orange Jerseys',
    desc: 'Official ICL T10 orange kit with your city name, number and sponsor inventory.',
    img: F + 'jersey-image.webp',
  },
];

const SLOTS = Array.from({ length: 12 }, (_, i) => ({
  n: i + 1,
  region: i < 6 ? 'Telangana' : 'Andhra Pradesh',
  img: `${F}franchise-${i + 1}.webp`,
}));

export const FranchiseOwnershipSection: React.FC = () => {
  const { setCurrentPage } = useApp();

  return (
    <section className="space-y-8" aria-labelledby="own-franchise-heading">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-[#FF5500] mb-1">Franchise Ownership</div>
          <h2 id="own-franchise-heading" className="text-2xl sm:text-4xl font-bebas tracking-wide text-[var(--kreeda-text-primary)]">
            OWN AN <span className="text-[#FF5500]">ICL T10</span> CRICKET FRANCHISE
          </h2>
          <p className="text-xs sm:text-sm text-[var(--kreeda-text-secondary)] mt-1 max-w-2xl leading-relaxed">
            Everything a franchise owner receives in Season 1, packaged and managed by the league.
          </p>
        </div>
        <button
          onClick={() => setCurrentPage('sponsors')}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#FF5500] hover:text-[#FF661A] transition self-start sm:self-auto"
        >
          <span>Enquire as Owner</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {PACKAGE_ITEMS.map((item) => (
          <article
            key={item.title}
            className="keep-dark group relative overflow-hidden border border-black/10 dark:border-white/10 bg-[#0A0F1D] text-white aspect-[4/3] transition-colors hover:border-[#FF5500]"
          >
            <img
              src={item.img}
              alt=""
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1D] via-[#0A0F1D]/60 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 space-y-1">
              <h3 className="keep-color font-bebas text-xl sm:text-2xl tracking-wide text-[#FBBF24]">{item.title}</h3>
              <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed">{item.desc}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#FF5500]">12 City Slots</div>
            <h3 className="font-bebas text-2xl tracking-wide text-[var(--kreeda-text-primary)]">
              6 TELANGANA · 6 ANDHRA PRADESH
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--kreeda-text-secondary)]">
            <Check className="w-4 h-4 text-[#10B981]" /> All slots open for enquiry
          </span>
        </div>
        <div className="grid grid-cols-3 xs:grid-cols-4 md:grid-cols-6 gap-3 sm:gap-4">
          {SLOTS.map((s) => (
            <button
              key={s.n}
              onClick={() => setCurrentPage('sponsors')}
              aria-label={`${s.region} franchise slot ${s.n}, open for enquiry`}
              className="group border border-black/10 dark:border-white/10 bg-[var(--kreeda-surface)] p-2 transition hover:border-[#FF5500] hover:-translate-y-0.5"
            >
              <img src={s.img} alt={`${s.region} slot ${s.n}`} loading="lazy" className="w-full aspect-square object-contain" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
