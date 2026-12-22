import { Fragment, useEffect, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { api, apiBlob, ApiError } from '../../api';
import { Button, Chip, Dialog, Drawer, Empty, ErrorState, fmtDateTime, Pager, SkeletonRows, STATUS_LABEL, timeAgo, useAsync, useDocTitle, useToast } from '../../ui';
import { DOC_KINDS, fmtSize, PLAYING_ROLES, PLATFORM_LABEL, type PlayerView } from '../player/model';
import { can, useAdmin } from './ctx';

interface Row { id: string; pathway: string; status: string; name?: string; phone?: string; state?: string; district?: string; submittedAt?: string }
interface Detail extends Omit<PlayerView, 'history'> { history: { from?: string; to: string; reason?: string; by?: string; at: string }[] }
interface Act { to: string; label: string; variant: 'primary' | 'ghost' | 'danger'; reason?: boolean; ask: string }

const FILTERS = ['SUBMITTED', 'DOCUMENT_QUERY', 'VERIFIED', 'TRIAL_INVITED', 'SHORTLISTED', 'ELIGIBLE', 'REJECTED', 'NOT_SELECTED'];

function actionsFor(status: string, pathway: string): Act[] {
  switch (status) {
    case 'SUBMITTED': return [
      { to: 'VERIFIED', label: 'Verify', variant: 'primary', ask: 'Mark this player as verified?' },
      { to: 'DOCUMENT_QUERY', label: 'Ask for documents', variant: 'ghost', reason: true, ask: 'What does the player need to fix? They will see this message.' },
      { to: 'REJECTED', label: 'Reject', variant: 'danger', reason: true, ask: 'Why is this application rejected? The player will see this reason. Rejection is final.' },
    ];
    case 'VERIFIED': return pathway === 'civilian'
      ? [{ to: 'TRIAL_INVITED', label: 'Invite to trial', variant: 'primary', ask: 'Invite this player to a trial?' }]
      : [{ to: 'ELIGIBLE', label: 'Add to player pool', variant: 'primary', ask: 'Add this influencer to the player pool for the auction?' }];
    case 'TRIAL_INVITED': return [
      { to: 'SHORTLISTED', label: 'Shortlist', variant: 'primary', ask: 'Shortlist this player after the trial?' },
      { to: 'NOT_SELECTED', label: 'Not selected', variant: 'danger', ask: 'Mark this player as not selected? This is final.' },
    ];
    case 'SHORTLISTED': return [{ to: 'ELIGIBLE', label: 'Add to player pool', variant: 'primary', ask: 'Add this player to the player pool for the auction?' }];
    default: return [];
  }
}

function DocThumb({ playerId, doc }: { playerId: string; doc: PlayerView['documents'][number] }) {
  const [url, setUrl] = useState<string>();
  const [fail, setFail] = useState(false);
  const isImg = doc.mime.startsWith('image/');
  useEffect(() => {
    if (!isImg) return;
    let live = true; let u: string | undefined;
    apiBlob(`/admin/players/${playerId}/documents/${doc.id}`).then((b) => { if (live) { u = URL.createObjectURL(b); setUrl(u); } }).catch(() => live && setFail(true));
    return () => { live = false; if (u) URL.revokeObjectURL(u); };
  }, [playerId, doc.id, isImg]);
  const toast = useToast();
  async function open() {
    try { const b = await apiBlob(`/admin/players/${playerId}/documents/${doc.id}`); window.open(URL.createObjectURL(b), '_blank', 'noopener'); }
    catch (e) { toast((e as ApiError).message, 'bad'); }
  }
  return (
    <div className="pt-docthumb">
      <button type="button" onClick={open} aria-label={`Open ${doc.filename}`}>
        {isImg ? (url ? <img src={url} alt="" /> : <i className={`bi ${fail ? 'bi-exclamation-triangle' : 'bi-hourglass-split'}`} aria-hidden="true" />) : <i className="bi bi-file-earmark-pdf" aria-hidden="true" />}
      </button>
      <div><b>{DOC_KINDS[doc.kind]?.label ?? doc.kind}</b>{doc.filename} · {fmtSize(doc.size)}</div>
    </div>
  );
}

export default function Players() {
  useDocTitle('Players');
  const { me, stats, reloadStats } = useAdmin();
  const toast = useToast();
  const [sp, setSp] = useSearchParams();
  const status = sp.get('status') ?? '';
  const pathway = sp.get('pathway') ?? '';
  const page = Number(sp.get('page') ?? 1) || 1;
  const [selId, setSelId] = useState<string | null>(null);
  const [act, setAct] = useState<Act | null>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const list = useAsync(() => api<{ items: Row[]; total: number; pageSize: number }>('/admin/players', { query: { status, pathway, page, pageSize: 20 } }), [status, pathway, page]);
  const detail = useAsync<Detail | null>(() => (selId ? api<Detail>(`/admin/players/${selId}`) : Promise.resolve(null)), [selId]);
  const setParam = (k: string, v: string) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); if (k !== 'page') n.delete('page'); setSp(n, { replace: true }); };

  if (!can.players(me)) return <Navigate to="/admin" replace />;
  const d = detail.data;
  const lastReason = d && [...d.history].reverse().find((h) => h.reason)?.reason;

  async function apply() {
    if (!act || !selId) return;
    if (act.reason && !reason.trim()) return;
    setBusy(true);
    try {
      await api(`/admin/players/${selId}/status`, { body: { to: act.to, reason: act.reason ? reason.trim() : undefined } });
      toast(`${d?.profile.fullName ?? "Player"} moved to "${STATUS_LABEL[act.to]}"`);
      setAct(null); setReason(''); detail.reload(); list.reload(); reloadStats();
    } catch (e) { toast((e as ApiError).message, 'bad'); setAct(null); detail.reload(); list.reload(); }
    finally { setBusy(false); }
  }

  return (
    <>
      <div><h1 className="pt-h1">Players</h1><p className="pt-lede">Review applications, check documents and move players through trials to the auction pool.</p></div>
      <section className="pt-tablecard">
        <div className="pt-toolbar">
          <div className="pt-tabs" role="group" aria-label="Status" style={{ flex: 1 }}>
            <button aria-pressed={!status} onClick={() => setParam('status', '')}>All</button>
            {FILTERS.map((s) => <button key={s} aria-pressed={status === s} onClick={() => setParam('status', s)}>{STATUS_LABEL[s]}{stats?.players?.[s] ? <span className="n">{stats.players[s]}</span> : null}</button>)}
          </div>
          <select className="pt-select" style={{ width: 'auto', minHeight: 38, padding: '6px 12px' }} aria-label="Pathway" value={pathway} onChange={(e) => setParam('pathway', e.target.value)}>
            <option value="">All pathways</option><option value="influencer">Influencer</option><option value="civilian">Civilian</option>
          </select>
        </div>
        {list.error ? <ErrorState message={list.error} onRetry={list.reload} /> : list.loading && !list.data ? <SkeletonRows rows={7} cols={5} /> : !list.data?.items.length ? (
          <Empty icon="bi-people" title={status || pathway ? 'No players match these filters' : 'No applications yet'} text={status || pathway ? 'Try another status or clear the filters.' : 'Submitted applications will show up here.'} action={(status || pathway) ? <Button variant="ghost" onClick={() => setSp({}, { replace: true })}>Clear filters</Button> : undefined} />
        ) : (
          <>
            <div className="pt-tablewrap" style={{ opacity: list.loading ? .6 : 1 }}>
              <table className="pt-table">
                <thead><tr><th>Player</th><th>Pathway</th><th>Location</th><th>Status</th><th>Submitted</th></tr></thead>
                <tbody>
                  {list.data.items.map((r) => (
                    <tr key={r.id} tabIndex={0} onClick={() => setSelId(r.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelId(r.id); } }} aria-label={`Open ${r.name ?? 'player'}`}>
                      <td className="who"><b>{r.name ?? 'Unnamed'}</b><small>{r.phone}</small></td>
                      <td><span className="pt-tag">{r.pathway === 'influencer' ? 'Influencer' : 'Civilian'}</span></td>
                      <td>{[r.district, r.state].filter(Boolean).join(', ')}</td>
                      <td><Chip status={r.status} /></td>
                      <td className="pt-time" title={fmtDateTime(r.submittedAt)}>{timeAgo(r.submittedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pager page={page} pageSize={list.data.pageSize} total={list.data.total} onPage={(p) => setParam('page', String(p))} />
          </>
        )}
      </section>

      <Drawer
        open={!!selId} onClose={() => setSelId(null)} title={d?.profile.fullName ?? 'Player'}
        subtitle={d && <><span className="pt-tag">{d.pathway === 'influencer' ? 'Influencer' : 'Civilian'}</span><Chip status={d.status} /><span>Submitted {timeAgo(d.submittedAt)}</span></>}
        footer={d && (actionsFor(d.status, d.pathway).length ? actionsFor(d.status, d.pathway).map((a) => <Button key={a.to} variant={a.variant} onClick={() => { setAct(a); setReason(''); }}>{a.label}</Button>) : <span className="pt-hint">No further actions for this status.</span>)}
      >
        {detail.error ? <ErrorState message={detail.error} onRetry={detail.reload} /> : !d ? <SkeletonRows rows={6} cols={2} /> : (
          <>
            {(d.status === 'DOCUMENT_QUERY' || d.status === 'REJECTED') && lastReason && <div className="pt-note"><b>{d.status === 'DOCUMENT_QUERY' ? 'Waiting on the player' : 'Rejected'}</b>{lastReason}</div>}
            <section className="pt-sec">
              <h3>Profile</h3>
              <dl className="pt-dl">
                {([
                  ['Mobile', d.profile.phone], ['Email', d.profile.email], ['Date of birth', d.profile.dob], ['Location', [d.profile.district, d.profile.state].filter(Boolean).join(', ')],
                  ['Role', PLAYING_ROLES.find((r) => r.value === d.profile.playingRole)?.label], ['Batting', d.profile.battingStyle ? String(d.profile.battingStyle).replace('-', ' ').replace(/^./, (ch: string) => ch.toUpperCase()) : ''], ['Bowling', d.profile.bowlingStyle],
                  ['Platform', PLATFORM_LABEL[d.profile.platform] ?? d.profile.platform], ['Profile', d.profile.profileUrl], ['Followers', d.profile.followers !== undefined ? Number(d.profile.followers).toLocaleString('en-IN') : ''],
                  ['Videos', (d.profile.videoLinks ?? []).join('\n')], ['Experience', d.profile.experience],
                ] as [string, string][]).filter(([, v]) => v).map(([k, v]) => (
                  <Fragment key={k}><dt>{k}</dt><dd style={{ whiteSpace: 'pre-line' }}>{/^https?:/.test(v.split('\n')[0]) ? v.split('\n').map((u) => <a key={u} href={u} target="_blank" rel="noreferrer noopener" style={{ display: 'block' }}>{u}</a>) : v}</dd></Fragment>
                ))}
              </dl>
            </section>
            <section className="pt-sec">
              <h3>Documents</h3>
              {d.documents.length === 0 ? <p className="pt-hint">No documents uploaded.</p> : <div className="pt-docs">{d.documents.map((x) => <DocThumb key={x.id} playerId={d.id} doc={x} />)}</div>}
              <p className="pt-hint" style={{ marginTop: 8 }}>Opening a document is recorded in the audit log.</p>
            </section>
            <section className="pt-sec">
              <h3>History</h3>
              <ol className="pt-timeline">{[...d.history].reverse().map((h, i) => <li key={i}>{h.from ? <>{STATUS_LABEL[h.from]} to <b>{STATUS_LABEL[h.to]}</b></> : <b>{STATUS_LABEL[h.to]}</b>}{h.reason && <span style={{ display: 'block' }}>{h.reason}</span>}<small>{fmtDateTime(h.at)}</small></li>)}</ol>
            </section>
          </>
        )}
      </Drawer>

      <Dialog
        open={!!act} onClose={() => !busy && setAct(null)} title={act?.label ?? ''}
        actions={<><Button variant="ghost" onClick={() => setAct(null)} disabled={busy}>Cancel</Button><Button variant={act?.variant === 'danger' ? 'danger' : 'primary'} loading={busy} disabled={!!act?.reason && !reason.trim()} onClick={apply}>{act?.label}</Button></>}
      >
        <p>{act?.ask}</p>
        {act?.reason && <textarea className="pt-textarea" data-autofocus aria-label="Message to the player" maxLength={500} placeholder="Write a clear, short reason" value={reason} onChange={(e) => setReason(e.target.value)} />}
      </Dialog>
    </>
  );
}
