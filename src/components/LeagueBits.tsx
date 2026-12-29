import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { SEASON_START, TBD_LABEL, fmtDate, teamById } from '../data/league';

export const LEAGUE_TABS = [
  { href: '/matches', label: 'Matches' },
  { href: '/teams', label: 'Teams' },
  { href: '/stats', label: 'Stats' },
  { href: '/auction', label: 'Auction' },
  { href: '/videos', label: 'Videos' },
];

export function Crest({ id, size = 56 }: { id: string; size?: number }) {
  if (id.startsWith('tbd')) {
    return <span className="lg-crest lg-crest--tbd" style={{ width: size, height: size, fontSize: size * 0.34 }} aria-hidden="true">?</span>;
  }
  const t = teamById(id);
  return (
    <span className="lg-crest lg-crest--img" style={{ width: size, height: size }}>
      <img src={`/images/teams/${t.id}.webp`} alt={`${t.name} emblem`} width={size} height={size} loading="lazy" decoding="async" />
    </span>
  );
}

export const teamName = (id: string) => (id.startsWith('tbd') ? TBD_LABEL[id] : teamById(id).name);

export function LeagueHead({ title, intro, here, children, className = '', preview }: { title: ReactNode; intro?: string; here: string; children?: ReactNode; className?: string; preview?: boolean }) {
  return (
    <section className={`lg-head ${className}`} data-here={here}>
      <div className="lg-wrap">
        <h1>{title}{preview && <Preview />}</h1>
        {intro && <p>{intro}</p>}
        {children}
      </div>
    </section>
  );
}

export function Empty({ icon, title, text, cta }: { icon: string; title: string; text: string; cta?: { href: string; label: string } }) {
  return (
    <div className="lg-empty">
      <i className={`bi ${icon}`} aria-hidden="true" />
      <h3>{title}</h3>
      <p>{text}</p>
      {cta && <Link className="tat-btn tat-btn--primary tat-btn--sm" to={cta.href}>{cta.label}</Link>}
    </div>
  );
}

export function Preview() {
  return <span className="lg-preview" title="Invented sample data used for demonstration">Preview data</span>;
}

export function SampleNote({ children }: { children: ReactNode }) {
  return <p className="lg-note"><i className="bi bi-info-circle" aria-hidden="true" /> {children}</p>;
}

export function ComingSoon({ title, here, icon, text }: { title: string; here: string; icon: string; text?: string }) {
  return (
    <>
      <LeagueHead title={title} here={here} />
      <section className="lg-body">
        <div className="lg-wrap">
          <Empty icon={icon} title="Coming soon" text={text ?? `Season 1 starts on ${fmtDate(SEASON_START, { day: 'numeric', month: 'long', year: 'numeric' })}. This page will go live with the season.`} cta={{ href: '/player-registration', label: 'Register as a player' }} />
        </div>
      </section>
    </>
  );
}
