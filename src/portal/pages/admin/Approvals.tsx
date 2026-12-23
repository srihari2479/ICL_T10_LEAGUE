import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, ApiError } from '../../api';
import { Button, Chip, Dialog, Empty, ErrorState, fmtDateTime, Pager, SkeletonRows, timeAgo, useAsync, useDocTitle, useToast } from '../../ui';
import { useAdmin } from './ctx';

interface Approval { _id: string; type: string; entity: string; entityId: string; summary: string; status: string; requestedBy: string; requestedByName?: string; requestedAt: string; decidedByName?: string; decidedAt?: string; reason?: string; canDecide: boolean }
const TYPE: Record<string, string> = { 'franchise.activate': 'Franchise activation', 'sponsor.proposal': 'Sponsor proposal' };
const FILTERS = ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'];
type Act = { kind: 'approve' | 'reject' | 'cancel'; a: Approval };

export default function Approvals() {
  useDocTitle('Approvals');
  const { me, reloadStats } = useAdmin();
  const toast = useToast();
  const [sp, setSp] = useSearchParams();
  const status = sp.get('status') ?? 'PENDING';
  const page = Number(sp.get('page') ?? 1) || 1;
  const [act, setAct] = useState<Act | null>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const { loading, data, error, reload } = useAsync(() => api<{ items: Approval[]; total: number; pageSize: number }>('/admin/approvals', { query: { status, page, pageSize: 20 } }), [status, page]);
  const setParam = (k: string, v: string) => { const n = new URLSearchParams(sp); n.set(k, v); if (k !== 'page') n.delete('page'); setSp(n, { replace: true }); };
  const isMain = me.role === 'main_admin';

  async function apply() {
    if (!act) return;
    setBusy(true);
    try {
      await api(`/admin/approvals/${act.a._id}/${act.kind}`, { method: 'POST', body: act.kind === 'reject' ? { reason: reason.trim() } : undefined });
      toast(act.kind === 'approve' ? 'Approved' : act.kind === 'reject' ? 'Rejected' : 'Request cancelled');
      setAct(null); setReason(''); reload(); reloadStats();
    } catch (e) { toast((e as ApiError).message, 'bad'); setAct(null); reload(); }
    finally { setBusy(false); }
  }
  const title = act?.kind === 'approve' ? 'Approve request' : act?.kind === 'reject' ? 'Reject request' : 'Cancel request';

  return (
    <>
      <div><h1 className="pt-h1">Approvals</h1><p className="pt-lede">{isMain ? 'Sensitive actions wait here for your decision. You cannot decide a request you made yourself.' : 'Requests you sent to the main admin, and what they decided.'}</p></div>
      <section className="pt-tablecard">
        <div className="pt-toolbar">
          <div className="pt-tabs" role="group" aria-label="Status">
            {FILTERS.map((s) => <button key={s} aria-pressed={status === s} onClick={() => setParam('status', s)}>{s === 'PENDING' ? 'Waiting' : s[0] + s.slice(1).toLowerCase()}</button>)}
          </div>
        </div>
        {error ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? <SkeletonRows rows={4} cols={4} /> : !data?.items.length ? (
          <Empty icon="bi-patch-check" title={status === 'PENDING' ? 'Nothing is waiting' : 'Nothing here yet'} text={status === 'PENDING' ? (isMain ? 'New requests from the team will show up here.' : 'When you ask for an activation, it will show here until it is decided.') : 'Try another status.'} />
        ) : (
          <>
            <div className="pt-tablewrap" style={{ opacity: loading ? .6 : 1 }}>
              <table className="pt-table">
                <thead><tr><th>Request</th><th>From</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {data.items.map((a) => (
                    <tr key={a._id}>
                      <td className="who"><b>{a.summary}</b><small>{TYPE[a.type] ?? a.type} · {timeAgo(a.requestedAt)}{a.entity === 'franchise' && <> · <Link to={`/admin/franchises?open=${a.entityId}`}>Open franchise</Link></>}{a.entity === 'sponsor_deal' && <> · <Link to={`/admin/deals?open=${a.entityId}`}>Open deal</Link></>}</small></td>
                      <td>{a.requestedByName ?? 'Admin'}</td>
                      <td><Chip status={a.status} />{a.decidedByName && <span className="sub" title={a.decidedAt ? fmtDateTime(a.decidedAt) : undefined}>by {a.decidedByName}</span>}{a.reason && <span className="sub">“{a.reason}”</span>}</td>
                      <td>
                        {a.status === 'PENDING' && (
                          <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {a.canDecide && <><Button size="sm" onClick={() => setAct({ kind: 'approve', a })}>Approve</Button><Button size="sm" variant="danger" onClick={() => { setReason(''); setAct({ kind: 'reject', a }); }}>Reject</Button></>}
                            {a.requestedBy === me.id && <Button size="sm" variant="ghost" onClick={() => setAct({ kind: 'cancel', a })}>Cancel request</Button>}
                            {isMain && !a.canDecide && a.requestedBy === me.id && <span className="pt-hint">Another main admin must decide</span>}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pager page={page} pageSize={data.pageSize} total={data.total} onPage={(p) => setParam('page', String(p))} />
          </>
        )}
      </section>

      <Dialog open={!!act} onClose={() => !busy && setAct(null)} title={title}
        actions={<><Button variant="ghost" onClick={() => setAct(null)} disabled={busy}>Back</Button><Button variant={act?.kind === 'reject' ? 'danger' : 'primary'} loading={busy} disabled={act?.kind === 'reject' && reason.trim().length < 3} onClick={apply}>{title}</Button></>}>
        <p>{act?.a.summary}</p>
        {act?.kind === 'approve' && <p className="pt-hint">The franchise becomes active and the owner can sign in.</p>}
        {act?.kind === 'reject' && <textarea className="pt-textarea" data-autofocus aria-label="Reason" maxLength={500} placeholder="Tell the team what to fix" value={reason} onChange={(e) => setReason(e.target.value)} />}
      </Dialog>
    </>
  );
}
