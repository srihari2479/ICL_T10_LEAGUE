import React from 'react';
import { Link } from 'react-router-dom';
import { PageHero, Section, SectionHeader, buttonPrimary, buttonSecondary } from '../ui/Section';
import { Roadmap, FactGrid } from '../ui/Roadmap';
import { InfoCards } from '../ui/Roadmap';
import { LEAGUE_FACTS, LEAGUE_ROADMAP, ROSTER_MODEL, CIVILIAN_RULES, SEASON_FAQ, PILLARS, STAKEHOLDERS, EVENT_DAYS, MATCH_SESSIONS, SCHEDULE_NOTE, ICL_PROVIDES, ICL_COST_NOTE, TAGLINE, ECOSYSTEM_LINE } from '../../data/leagueContent';

export const LeagueView: React.FC = () => (
  <>
    <PageHero
      title="SEASON 1 · THE ROAD TO 7 MARCH 2027"
      description="ICL T10, the Influencer Cricket League: the game, the creators, the region. Here is how Season 1 works and what happens when."
      watermark="SEASON"
      image="/assets/media_season1_launch.jpg"
    />

    <Section tone="alt" watermark="WHY">
      <SectionHeader title={TAGLINE.replace(/\.$/, '')} description={`A sports, creator and regional brand platform with cricket at its centre. ${ECOSYSTEM_LINE}.`} />
      <InfoCards items={PILLARS} columns={3} />
      <h3 className="font-bebas text-3xl tracking-wide text-[var(--kreeda-text-primary)] pt-2">Who it is for</h3>
      <InfoCards items={STAKEHOLDERS} columns={3} />
    </Section>

    <Section tone="base" watermark="FORMAT">
      <SectionHeader title="League at a glance" description="Ten overs a side, a single round-robin and a four-team playoff." />
      <FactGrid items={LEAGUE_FACTS} />
    </Section>

    <Section tone="night" watermark="ROADMAP">
      <SectionHeader title="Season 1 roadmap" description="From the press announcement on 25 December 2026 to the final on 7 March 2027." />
      <Roadmap steps={LEAGUE_ROADMAP} columns={4} />
    </Section>

    <Section tone="base" watermark="SCHEDULE">
      <SectionHeader title="The 10-day tournament" description="Four matches a day across the league stage, with two reserve days held for weather and operations." />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {EVENT_DAYS.map((d) => (
          <div key={d.day} className="panel p-5 space-y-1.5 border-t-4 border-t-accent">
            <div className="text-sm font-bold text-accent-ink">{d.day}</div>
            <h3 className="font-bebas text-2xl tracking-wide text-[var(--kreeda-text-primary)]">{d.title}</h3>
            <p className="text-sm leading-relaxed text-[var(--kreeda-text-secondary)]">{d.text}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {MATCH_SESSIONS.map((m) => (
          <div key={m.title} className="panel p-5">
            <div className="text-sm font-bold text-accent-ink">{m.time}</div>
            <div className="font-bebas text-2xl tracking-wide text-[var(--kreeda-text-primary)]">{m.title}</div>
            <p className="text-sm text-[var(--kreeda-text-secondary)]">{m.text}</p>
          </div>
        ))}
      </div>
      <p className="text-sm text-[var(--kreeda-text-muted)]">{SCHEDULE_NOTE}</p>
    </Section>

    <Section tone="night" watermark="SUPPORT">
      <SectionHeader title="Managed and funded by ICL T10" description="The league runs the tournament so franchises can focus on their region." />
      <InfoCards items={ICL_PROVIDES} columns={3} />
      <p className="text-sm leading-relaxed text-[var(--kreeda-text-secondary)] max-w-3xl">{ICL_COST_NOTE}</p>
    </Section>

    <Section tone="alt" watermark="SQUAD">
      <SectionHeader title="Inside every squad" description="Every franchise fields 16 players. A female brand icon represents the team beside them." />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {ROSTER_MODEL.map((r) => (
          <div key={r.title} className="panel p-5 sm:p-6 space-y-2 border-t-4 border-t-accent">
            <div className="font-bebas text-6xl leading-none text-accent-ink">{r.count}</div>
            <h3 className="font-bebas text-2xl tracking-wide text-[var(--kreeda-text-primary)]">{r.title}</h3>
            <p className="text-sm leading-relaxed text-[var(--kreeda-text-secondary)]">{r.rule}</p>
          </div>
        ))}
      </div>
      <div className="panel p-5 sm:p-6">
        <h3 className="font-bebas text-2xl tracking-wide text-[var(--kreeda-text-primary)]">Civilian player rules</h3>
        <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-[var(--kreeda-text-secondary)]">
          {CIVILIAN_RULES.map((c) => (
            <li key={c} className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 bg-accent flex-shrink-0" />{c}</li>
          ))}
        </ul>
      </div>
    </Section>

    <Section tone="base" watermark="FAQ">
      <SectionHeader title="Season 1 questions" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SEASON_FAQ.map((f) => (
          <div key={f.q} className="panel p-5 space-y-1.5">
            <h3 className="font-bold text-base text-[var(--kreeda-text-primary)]">{f.q}</h3>
            <p className="text-sm leading-relaxed text-[var(--kreeda-text-secondary)]">{f.a}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <Link to="/players" className={buttonPrimary}>Play in Season 1</Link>
        <Link to="/franchise" className={buttonSecondary}>Own a franchise</Link>
        <Link to="/sponsors" className={buttonSecondary}>Partner as a brand</Link>
      </div>
    </Section>
  </>
);
