import React from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, Flame, Handshake, CheckCircle2, ArrowRight } from 'lucide-react';
import { ROSTER_MODEL } from '../../data/leagueContent';
import { Section, SectionHeader, buttonPrimary } from '../ui/Section';

const GATEWAYS: {
  tag: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  icon: typeof UserPlus;
  perks: string[];
  cta: string;
  to: string;
}[] = [
  {
    tag: 'Players and creators',
    title: 'Your talent deserves a bigger stage',
    description:
      'Play for a regional franchise as an influencer, icon or civilian player and grow your name across both Telugu states.',
    image: '/assets/player_trials_3d.webp',
    imageAlt: 'Official player cricket equipment',
    icon: UserPlus,
    perks: [
      'Influencer players: 50K+ followers',
      'Civilian players: age 18–24, no follower count',
      'Brand collaborations through a creator marketplace',
    ],
    cta: 'See player pathways',
    to: '/players',
  },
  {
    tag: 'Franchise owners',
    title: 'Own your region. Build your team.',
    description:
      'Take one of eight regional franchises and grow your brand network across a mapped set of districts.',
    image: '/assets/icl/team_sponsorship/hyderabad.webp',
    imageAlt: 'ICL T10 franchise jersey',
    icon: Flame,
    perks: [
      'Team identity, auction entry and broadcast access',
      'Defined revenue splits with ICL and creators',
      'Franchise dashboard and sponsor introductions',
    ],
    cta: 'Explore franchises',
    to: '/franchise',
  },
  {
    tag: 'Brands and sponsors',
    title: 'Put your brand in the heart of Telugu cricket',
    description:
      'Sponsor the league, a single team or a creator campaign, from a starter pilot to a fully integrated season.',
    image: '/assets/icl/banners/stadium-floating.webp',
    imageAlt: 'ICL T10 stadium',
    icon: Handshake,
    perks: [
      'League tiers from Title Partner to Venue Partner',
      'Jersey, boundary, LED and social placements',
      'Creator campaigns planned and tracked in one place',
    ],
    cta: 'Become a partner',
    to: '/sponsors',
  },
];

export const GatewaysBanner: React.FC = () => {
  return (
    <Section tone="base" watermark="JOIN" reveal="fade">
      <SectionHeader
        title="Step onto the cricket stage"
        description="Invest. Own. Play. Partner. Grow. Three ways to be part of Season 1: play, own a team or back the league."
      />

      <div data-stagger className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:gap-6">
        {GATEWAYS.map((g) => {
          const Icon = g.icon;
          return (
            <article key={g.title} data-reveal="rise-lg" className="group flex flex-col overflow-hidden border border-[var(--kreeda-border)] bg-[var(--kreeda-surface)] hover:border-accent transition-colors shadow-[0_20px_50px_-30px_rgba(13,43,96,0.35)]">
              <div className="arena relative h-48 sm:h-52 overflow-hidden flex items-center justify-between px-6 sm:px-8">
                <span aria-hidden="true" className="absolute -right-4 -bottom-6 font-bebas text-[7rem] leading-none text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,0.1)]">{g.tag.split(' ')[0].toUpperCase()}</span>
                <div className="relative space-y-3 max-w-[58%]">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-accent-ink">
                    <Icon className="w-4 h-4" />
                    {g.tag}
                  </span>
                  <h3 className="font-bebas text-2xl sm:text-3xl tracking-wide leading-[0.98] text-white">{g.title}</h3>
                </div>
                <img
                  src={g.image}
                  alt={g.imageAlt}
                  className="relative h-32 w-32 sm:h-40 sm:w-40 object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.5)] group-hover:-translate-y-1 group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="flex flex-col flex-1 p-5 sm:p-7">
                <p className="text-sm leading-relaxed text-[var(--kreeda-text-secondary)]">{g.description}</p>
                <ul className="mt-4 space-y-2 text-sm text-[var(--kreeda-text-secondary)]">
                  {g.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0 text-accent-ink" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-6">
                  <Link to={g.to} className={`${buttonPrimary} w-full`}>
                    <span>{g.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="panel p-5 sm:p-7 space-y-5">
        <div>
          <h3 className="font-bebas text-3xl sm:text-4xl tracking-wide text-[var(--kreeda-text-primary)]">Every franchise, one squad formula</h3>
          <p className="mt-1 text-sm text-[var(--kreeda-text-secondary)]">Sixteen players per team, plus a female brand icon who represents the franchise.</p>
        </div>
        <div data-stagger className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--kreeda-border-subtle)] border border-[var(--kreeda-border-subtle)]">
          {ROSTER_MODEL.map((r) => (
            <div key={r.title} data-reveal="pop" className="cell p-4 sm:p-5 bg-[var(--kreeda-surface)]">
              <div className="font-bebas text-5xl sm:text-6xl leading-none text-accent-ink tabular-nums">{r.count}</div>
              <div className="mt-1 text-sm sm:text-base font-bold text-[var(--kreeda-text-primary)]">{r.title}</div>
            </div>
          ))}
        </div>
        <Link to="/league" className="inline-flex items-center gap-2 text-sm font-bold text-accent-ink hover:underline">
          See the Season 1 roadmap <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </Section>
  );
};
