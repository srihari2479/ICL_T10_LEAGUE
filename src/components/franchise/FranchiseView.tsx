import React from 'react';
import { Link } from 'react-router-dom';
import { Info } from 'lucide-react';
import { PageHero, Section, SectionHeader, buttonPrimary, buttonSecondary } from '../ui/Section';
import { Roadmap, InfoCards } from '../ui/Roadmap';
import { HUBS, FRANCHISE_RECEIVES, TERRITORY_LAYERS, REVENUE_SPLITS, FRANCHISE_ROADMAP, FRANCHISE_DISCLAIMER, INVESTMENT, ICL_PROVIDES, ICL_COST_NOTE, OWNER_FOCUS, REVENUE_STREAMS, OWNER_PRIORITIES, REVENUE_TREATMENT } from '../../data/leagueContent';

export const FranchiseView: React.FC = () => (
  <>
    <PageHero
      title="OWN YOUR REGION. BUILD YOUR TEAM."
      description="Grow your brand network with one of eight regional franchises. The league brings the stage; you bring the region."
      watermark="OWN"
      image="/assets/icl/banners/about-us-BG-image.webp"
    >
      <div className="flex flex-wrap gap-3 mt-2">
        <Link to="/sponsors" className={buttonPrimary}>Enquire about a franchise</Link>
        <Link to="/districts" className={buttonSecondary}>See the districts</Link>
      </div>
    </PageHero>

    <Section tone="base" watermark="WHAT">
      <SectionHeader title="What a franchise receives" />
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FRANCHISE_RECEIVES.map((r) => (
          <li key={r} className="panel p-5 flex items-start gap-3 text-sm font-semibold text-[var(--kreeda-text-primary)]">
            <span className="mt-1.5 w-2 h-2 bg-accent flex-shrink-0" />{r}
          </li>
        ))}
      </ul>
      <div className="panel p-5 sm:p-6 flex gap-3 items-start border-l-4 border-l-accent">
        <Info className="w-5 h-5 text-accent-ink flex-shrink-0 mt-0.5" />
        <p className="text-sm leading-relaxed text-[var(--kreeda-text-secondary)]">{FRANCHISE_DISCLAIMER}</p>
      </div>
    </Section>

    <Section tone="alt" watermark="INVEST">
      <SectionHeader title="The investment" description="One planning figure, with the auction wallet inside it." />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="panel p-6"><div className="font-bebas text-6xl leading-none text-accent-ink">{INVESTMENT.total}</div><p className="mt-2 text-sm font-semibold text-[var(--kreeda-text-primary)]">Total franchise investment (planning benchmark)</p></div>
        <div className="panel p-6"><div className="font-bebas text-6xl leading-none text-accent-ink">{INVESTMENT.wallet}</div><p className="mt-2 text-sm font-semibold text-[var(--kreeda-text-primary)]">Player auction wallet, included in the total</p></div>
      </div>
      <p className="text-sm leading-relaxed text-[var(--kreeda-text-secondary)] max-w-3xl">{INVESTMENT.note}</p>
    </Section>

    <Section tone="base" watermark="COSTS">
      <SectionHeader title="What ICL T10 covers, what you focus on" description="Tournament delivery is run centrally. Your job is the region." />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="panel p-5 sm:p-6 space-y-3">
          <h3 className="font-bebas text-2xl tracking-wide text-[var(--kreeda-text-primary)]">Managed and funded by ICL T10</h3>
          <ul className="space-y-2 text-sm text-[var(--kreeda-text-secondary)]">
            {ICL_PROVIDES.map((p) => <li key={p.title} className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 bg-accent flex-shrink-0" /><span><strong className="text-[var(--kreeda-text-primary)]">{p.title}.</strong> {p.text}</span></li>)}
          </ul>
        </div>
        <div className="panel p-5 sm:p-6 space-y-3">
          <h3 className="font-bebas text-2xl tracking-wide text-[var(--kreeda-text-primary)]">Franchise owner focus</h3>
          <ul className="space-y-2 text-sm text-[var(--kreeda-text-secondary)]">
            {OWNER_FOCUS.map((o) => <li key={o} className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 bg-accent flex-shrink-0" />{o}</li>)}
          </ul>
        </div>
      </div>
      <p className="text-sm leading-relaxed text-[var(--kreeda-text-muted)] max-w-3xl">{ICL_COST_NOTE}</p>
    </Section>

    <Section tone="night" watermark="HUBS">
      <SectionHeader title="Eight hubs, every district mapped" description="Each franchise owns a hub city and the districts around it." />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {HUBS.map((h) => (
          <div key={h.team} className="panel p-5 sm:p-6 space-y-3">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-bebas text-3xl tracking-wide text-[var(--kreeda-text-primary)]">{h.team}</h3>
              <span className="text-xs font-bold text-accent-ink">{h.state === 'AP' ? 'Andhra Pradesh' : 'Telangana'}</span>
            </div>
            <p className="text-sm font-semibold text-accent-ink">{h.zone}</p>
            <p className="text-sm leading-relaxed text-[var(--kreeda-text-secondary)]">{h.districts.join(', ')}</p>
          </div>
        ))}
      </div>
    </Section>

    <Section tone="alt" watermark="REGION">
      <SectionHeader title="Build your territory" description="Five layers turn a district map into a brand network." />
      <InfoCards items={TERRITORY_LAYERS} />
    </Section>

    <Section tone="alt" watermark="STREAMS">
      <SectionHeader title="Ten revenue streams" description="Commercial inventory a franchise can build in its territory." />
      <InfoCards items={REVENUE_STREAMS} />
      <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {OWNER_PRIORITIES.map((o) => <li key={o} className="panel p-5 flex items-start gap-3 text-sm text-[var(--kreeda-text-secondary)]"><span className="mt-1.5 w-2 h-2 bg-accent flex-shrink-0" />{o}</li>)}
      </ul>
    </Section>

    <Section tone="base" watermark="SPLIT">
      <SectionHeader title="How revenue is shared" description="Three defined splits. League-wide sponsorship is controlled centrally." />
      <p className="text-sm leading-relaxed text-[var(--kreeda-text-muted)] max-w-3xl">{REVENUE_TREATMENT}</p>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        {REVENUE_SPLITS.map((s) => (
          <div key={s.title} className="panel p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="font-bebas text-2xl tracking-wide text-[var(--kreeda-text-primary)]">{s.title}</h3>
              <p className="text-sm text-[var(--kreeda-text-secondary)] mt-1">{s.when}</p>
            </div>
            <div className="flex h-3 w-full overflow-hidden bg-black/10 dark:bg-white/10">
              {s.parts.map((p, i) => (
                <div key={p.who} style={{ width: `${p.pct}%` }} className={i === 0 ? 'bg-accent' : i === 1 ? 'bg-[#4A63C9]' : 'bg-[#8FA0E0]'} />
              ))}
            </div>
            <ul className="space-y-1 text-sm">
              {s.parts.map((p, i) => (
                <li key={p.who} className="flex justify-between text-[var(--kreeda-text-primary)]">
                  <span className="flex items-center gap-2"><span className={`w-2.5 h-2.5 ${i === 0 ? 'bg-accent' : i === 1 ? 'bg-[#4A63C9]' : 'bg-[#8FA0E0]'}`} />{p.who}</span>
                  <span className="font-bold">{p.pct}%</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>

    <Section tone="night" watermark="ROADMAP">
      <SectionHeader title="Your participation and growth roadmap" />
      <Roadmap steps={FRANCHISE_ROADMAP} columns={3} />
      <div className="flex flex-wrap gap-3">
        <Link to="/sponsors" className={buttonPrimary}>Start a franchise enquiry</Link>
        <Link to="/league" className={buttonSecondary}>See the season roadmap</Link>
      </div>
    </Section>
  </>
);
