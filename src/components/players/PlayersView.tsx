import React from 'react';
import { Link } from 'react-router-dom';
import { PageHero, Section, SectionHeader, buttonPrimary, buttonSecondary } from '../ui/Section';
import { Roadmap, InfoCards } from '../ui/Roadmap';
import { PLAYER_PATHWAYS, PLAYER_ROADMAP, PLAYER_BENEFITS, PLAYER_GROWTH, CREATOR_DASHBOARD, PLAYER_BENEFIT_GROUPS, CHEQUE_NOTE, VERIFICATION_RULES } from '../../data/leagueContent';

export const PlayersView: React.FC = () => (
  <>
    <PageHero
      title="YOUR TALENT DESERVES A BIGGER STAGE"
      description="Creators and cricketers: choose your pathway, join a franchise and grow your name on a league built for Telugu cricket."
      watermark="PLAYERS"
      image="/assets/icl/banners/about-us-BG-image.webp"
    >
      <div className="flex flex-wrap gap-3 mt-2">
        <Link to="/register-player" className={buttonPrimary}>Register as a player</Link>
        <Link to="/register-influencer" className={buttonSecondary}>Join as a creator</Link>
      </div>
    </PageHero>

    <Section tone="base" watermark="PATHS">
      <SectionHeader title="Three ways in" description="Pick the pathway that fits you. Every franchise has places for all three." />
      <InfoCards items={PLAYER_PATHWAYS} />
    </Section>

    <Section tone="night" watermark="JOURNEY">
      <SectionHeader title="Your participation roadmap" description="From registration to your first match day." />
      <Roadmap steps={PLAYER_ROADMAP} columns={3} />
    </Section>

    <Section tone="alt" watermark="GROWTH">
      <SectionHeader title="Your growth roadmap" description="Playing is the start. Here is how a creator grows with the league." />
      <Roadmap steps={PLAYER_GROWTH} columns={3} />
      <InfoCards items={PLAYER_BENEFITS} />
      <h3 className="font-bebas text-3xl tracking-wide text-[var(--kreeda-text-primary)] pt-2">What you get</h3>
      <InfoCards items={PLAYER_BENEFIT_GROUPS} />
      <div className="panel p-5 border-l-4 border-l-accent"><p className="text-sm leading-relaxed text-[var(--kreeda-text-secondary)]">{CHEQUE_NOTE}</p></div>
    </Section>

    <Section tone="night" watermark="CHECKS">
      <SectionHeader title="How eligibility is verified" />
      <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {VERIFICATION_RULES.map((v) => (
          <li key={v} className="panel p-5 flex items-start gap-3 text-sm text-[var(--kreeda-text-secondary)]"><span className="mt-1.5 w-2 h-2 bg-accent flex-shrink-0" />{v}</li>
        ))}
      </ul>
    </Section>

    <Section tone="base" watermark="HUB">
      <SectionHeader title="Your creator dashboard" description="One place to manage your season." />
      <div className="flex flex-wrap gap-2">
        {CREATOR_DASHBOARD.map((d) => (
          <span key={d} className="px-4 py-2 panel text-sm font-semibold text-[var(--kreeda-text-primary)]">{d}</span>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <Link to="/register-player" className={buttonPrimary}>Start your registration</Link>
        <Link to="/tracker" className={buttonSecondary}>Track an application</Link>
      </div>
    </Section>
  </>
);
