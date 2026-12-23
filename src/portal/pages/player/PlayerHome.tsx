import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../../api';
import { useAuth } from '../../auth';
import { Button, Chip, ErrorState, fmtDateTime, SkeletonRows, STATUS_LABEL, useDocTitle } from '../../ui';
import { DOC_KINDS, fmtSize, PLAYING_ROLES, PLATFORM_LABEL, resumeStep, type PlayerView } from './model';
import Tracker from './Tracker';
import Wizard from './Wizard';

export function PortalTop({ who }: { who?: string }) {
  const { signOut } = useAuth();
  return (
    <header className="pt-top">
      <div className="pt-top__in">
        <Link to="/" aria-label="ICL T10 website"><img src="/images/logo/icl-logo.webp" alt="ICL T10" width="72" height="40" /></Link>
        <span className="pt-top__sp" />
        {who && <span className="pt-top__who">Signed in as<br /><b style={{ color: '#fff' }}>{who}</b></span>}
        <Button variant="quiet" size="sm" onClick={signOut}>Sign out</Button>
      </div>
    </header>
  );
}

const looksLikeEmail = (s: string) => s.includes('@');

export default function PlayerHome() {
  useDocTitle('My application');
  const [view, setView] = useState<PlayerView | null | undefined>(undefined);
  const [ident, setIdent] = useState('');
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);

  const load = () => {
    setError(''); setView(undefined);
    Promise.all([
      api<PlayerView>('/players/me').catch((e: ApiError) => { if (e.status === 404) return null; throw e; }),
      api<{ identifier?: string }>('/me'),
    ]).then(([v, me]) => { setView(v); setIdent(me.identifier ?? ''); }).catch((e) => setError(e.message));
  };
  useEffect(load, []);

  const prefill: Record<string, string> = ident ? (looksLikeEmail(ident) ? { email: ident } : { phone: ident }) : {};
  const status = view?.status;
  const open = !view || status === 'DRAFT' || status === 'DOCUMENT_QUERY';
  const lastReason = [...(view?.history ?? [])].reverse().find((h) => h.to === status && h.reason)?.reason;

  return (
    <>
      <PortalTop who={ident} />
      <main className="pt-main" id="main">
        <div>
          <h1 className="pt-h1">{view?.profile?.fullName ? `Hello, ${String(view.profile.fullName).split(' ')[0]}` : 'Player application'}</h1>
          <p className="pt-lede">ICL T10 Season 1 runs 25 February to 7 March 2027. Track your application here.</p>
        </div>
        {error ? <div className="pt-card"><ErrorState message={error} onRetry={load} /></div> : view === undefined ? <div className="pt-card"><SkeletonRows rows={5} cols={3} /></div> : (
          <>
            <Tracker status={view?.status} pathway={view?.pathway} />
            {(status === 'DOCUMENT_QUERY' || status === 'REJECTED' || status === 'NOT_SELECTED') && lastReason && (
              <div className="pt-note" role="alert"><b>{status === 'DOCUMENT_QUERY' ? 'What the team asked for' : 'Reason from the team'}</b>{lastReason}</div>
            )}
            {open ? (
              <Wizard
                key={status === 'DOCUMENT_QUERY' ? 'query' : 'draft'} initial={view} prefill={prefill}
                startStep={view ? resumeStep(view) : 0}
                onSaved={(v) => setView((o) => (o ? { ...o, ...v } : v))}
                onSubmitted={(v) => { setView(v); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              />
            ) : (
              <Summary v={view!} editing={editing} setEditing={setEditing} />
            )}
          </>
        )}
      </main>
    </>
  );
}

function Summary({ v }: { v: PlayerView; editing: boolean; setEditing: (b: boolean) => void }) {
  const p = v.profile;
  const rows: [string, string | undefined][] = [
    ['Pathway', v.pathway === 'influencer' ? 'Influencer player' : 'Civilian emerging player'],
    ['Name', p.fullName], ['Date of birth', p.dob], ['Mobile', p.phone], ['Email', p.email], ['Location', [p.district, p.state].filter(Boolean).join(', ')],
    ['Role', PLAYING_ROLES.find((r) => r.value === p.playingRole)?.label], ['Batting', p.battingStyle?.replace('-', ' ')], ['Bowling', p.bowlingStyle],
    ...(v.pathway === 'influencer' ? ([['Platform', PLATFORM_LABEL[p.platform] ?? p.platform], ['Profile', p.profileUrl], ['Followers', p.followers !== undefined ? Number(p.followers).toLocaleString('en-IN') : undefined]] as [string, string | undefined][]) : []),
  ];
  return (
    <div className="pt-grid2" style={{ alignItems: 'start' }}>
      <section className="pt-card" aria-labelledby="sum-h">
        <h2 id="sum-h" style={{ fontSize: 18, marginBottom: 14 }}>Your application</h2>
        <dl className="pt-dl">{rows.filter((r) => r[1]).map(([k, val]) => <Fragment key={k}><dt>{k}</dt><dd style={{ textTransform: k === 'Batting' ? 'capitalize' : undefined }}>{val}</dd></Fragment>)}</dl>
        <h3 style={{ fontSize: 14, margin: '20px 0 10px', color: 'var(--muted)' }}>Documents</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {v.documents.map((d) => <div className="pt-doc" key={d.id}><i className={`bi ${d.mime === 'application/pdf' ? 'bi-file-earmark-pdf' : 'bi-file-earmark-image'}`} aria-hidden="true" /><div><b>{d.filename}</b><small>{DOC_KINDS[d.kind]?.label} · {fmtSize(d.size)}</small></div></div>)}
        </div>
      </section>
      <section className="pt-card" aria-labelledby="hist-h">
        <h2 id="hist-h" style={{ fontSize: 18, marginBottom: 14 }}>History</h2>
        <ol className="pt-timeline">
          {[...v.history].reverse().map((h, i) => (
            <li key={i}><Chip status={h.to} />{h.reason && <span style={{ display: 'block', marginTop: 4 }}>{h.reason}</span>}<small>{fmtDateTime(h.at)}</small></li>
          ))}
          {v.history.length === 0 && <li>Status: {STATUS_LABEL[v.status]}</li>}
        </ol>
      </section>
    </div>
  );
}
