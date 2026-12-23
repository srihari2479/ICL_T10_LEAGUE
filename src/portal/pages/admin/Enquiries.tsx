import { Fragment, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { api, ApiError } from '../../api';
import { Button, Chip, Drawer, Empty, ErrorState, fmtDateTime, Pager, SkeletonRows, STATUS_LABEL, timeAgo, titleCase, useAsync, useDocTitle, useToast } from '../../ui';
import { can, useAdmin } from './ctx';

interface Enquiry { _id: string; type: 'franchise' | 'sponsor' | 'contact'; name: string; email: string; phone: string; status: string; fields: Record<string, string>; notes: { by: string; text: string; at: string }[]; assignedTo?: string; createdAt: string }
const TYPE_LABEL: Record<string, string> = { franchise: 'Franchise', sponsor: 'Partnership', contact: 'Contact' };
const STATUSES = ['NEW', 'CONTACTED', 'QUALIFIED', 'CLOSED'];
const FIELD_LABEL: Record<string, string> = {
  company: 'Company', preferredState: 'Preferred state', franchise: 'Franchise', note: 'Note', brand: 'Brand', designation: 'Designation', category: 'Category', interest: 'Interest',
  budget: 'Budget', website: 'Website', objectives: 'Objectives', message: 'Message', organization: 'Organization', subject: 'Subject',
};
const summary = (e: Enquiry) => (e.type === 'franchise' ? [e.fields.franchise, e.fields.preferredState] : e.type === 'sponsor' ? [e.fields.brand, e.fields.interest] : [e.fields.subject, e.fields.category]).filter(Boolean);

export default function Enquiries() {
  useDocTitle('Enquiries');
  const { me, stats, reloadStats } = useAdmin();
  const toast = useToast();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const type = sp.get('type') ?? '';
  const status = sp.get('status') ?? '';
  const page = Number(sp.get('page') ?? 1) || 1;
  const [sel, setSel] = useState<Enquiry | null>(null);
  const [note, setNote] = useState('');
  const [owner, setOwner] = useState('');
  const [busy, setBusy] = useState(false);

  const types = stats ? Object.keys(stats.enquiries) : [];
  const { loading, data, error, reload } = useAsync(() => api<{ items: Enquiry[]; total: number; pageSize: number }>('/admin/enquiries', { query: { type, status, page, pageSize: 20 } }), [type, status, page]);
  const setParam = (k: string, v: string) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); if (k !== 'page') n.delete('page'); setSp(n, { replace: true }); };

  if (!can.enquiries(me)) return <Navigate to="/admin" replace />;

  const counts = (t: string) => { const s = t ? stats?.enquiries[t] : undefined; return s ? Object.values(s).reduce((a, b) => a + b, 0) : undefined; };
  const open = (e: Enquiry) => { setSel(e); setNote(''); setOwner(e.assignedTo ?? ''); };

  async function startOnboarding() {
    if (!sel) return;
    setBusy(true);
    try {
      const f = await api<{ _id: string }>('/admin/franchises', { method: 'POST', body: { enquiryId: sel._id } });
      toast('Onboarding started'); reloadStats(); nav(`/admin/franchises?open=${f._id}`);
    } catch (e) { toast((e as ApiError).message, 'bad'); }
    finally { setBusy(false); }
  }

  async function startDeal() {
    if (!sel) return;
    setBusy(true);
    try {
      const d = await api<{ _id: string }>('/admin/deals', { method: 'POST', body: { enquiryId: sel._id } });
      toast('Deal started'); reloadStats(); nav(`/admin/deals?open=${d._id}`);
    } catch (e) { toast((e as ApiError).message, 'bad'); }
    finally { setBusy(false); }
  }

  async function patch(body: { status?: string; assignedTo?: string; note?: string }, ok: string) {
    if (!sel) return;
    setBusy(true);
    try {
      await api(`/admin/enquiries/${sel._id}`, { method: 'PATCH', body });
      const fresh = await api<Enquiry>(`/admin/enquiries/${sel._id}`);
      setSel(fresh); reload(); reloadStats(); toast(ok);
      if (body.note) setNote('');
    } catch (e) { toast((e as ApiError).message, 'bad'); }
    finally { setBusy(false); }
  }

  return (
    <>
      <div><h1 className="pt-h1">Enquiries</h1><p className="pt-lede">Messages from the website forms. Open one to reply, assign an owner and move it along.</p></div>
      <section className="pt-tablecard">
        <div className="pt-toolbar">
          {types.length > 1 && (
            <div className="pt-tabs" role="group" aria-label="Enquiry type">
              <button aria-pressed={!type} onClick={() => setParam('type', '')}>All</button>
              {types.map((t) => <button key={t} aria-pressed={type === t} onClick={() => setParam('type', t)}>{TYPE_LABEL[t]}<span className="n">{counts(t)}</span></button>)}
            </div>
          )}
          <span style={{ flex: 1 }} />
          <div className="pt-tabs" role="group" aria-label="Status">
            <button aria-pressed={!status} onClick={() => setParam('status', '')}>Any status</button>
            {STATUSES.map((s) => <button key={s} aria-pressed={status === s} onClick={() => setParam('status', s)}>{STATUS_LABEL[s]}</button>)}
          </div>
        </div>
        {error ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? <SkeletonRows rows={7} cols={5} /> : !data?.items.length ? (
          <Empty icon="bi-inbox" title={status || type ? 'Nothing matches these filters' : 'No enquiries yet'} text={status || type ? 'Try a different status or type.' : 'When someone sends a form on the website, it will show up here.'} action={(status || type) ? <Button variant="ghost" onClick={() => setSp({}, { replace: true })}>Clear filters</Button> : undefined} />
        ) : (
          <>
            <div className="pt-tablewrap" style={{ opacity: loading ? .6 : 1 }}>
              <table className="pt-table">
                <thead><tr><th>From</th><th>About</th><th>Status</th><th>Received</th></tr></thead>
                <tbody>
                  {data.items.map((e) => (
                    <tr key={e._id} tabIndex={0} onClick={() => open(e)} onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(e); } }} aria-label={`Open enquiry from ${e.name}`}>
                      <td className="who"><b>{e.name}</b><small>{e.email}</small></td>
                      <td><span className="pt-tag">{TYPE_LABEL[e.type]}</span> <span style={{ marginLeft: 6 }}>{summary(e)[0]}</span>{summary(e)[1] && <span className="sub">{summary(e)[1]}</span>}</td>
                      <td><Chip status={e.status} />{e.assignedTo && <span className="sub">Owner: {e.assignedTo}</span>}</td>
                      <td className="pt-time" title={fmtDateTime(e.createdAt)}>{timeAgo(e.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pager page={page} pageSize={data.pageSize} total={data.total} onPage={(p) => setParam('page', String(p))} />
          </>
        )}
      </section>

      <Drawer open={!!sel} onClose={() => setSel(null)} title={sel?.name ?? ''} subtitle={sel && <><span className="pt-tag">{TYPE_LABEL[sel.type]}</span><Chip status={sel.status} /><span>Received {timeAgo(sel.createdAt)}</span></>}>
        {sel && (
          <>
            <section className="pt-sec">
              <h3>Move it along</h3>
              <div className="pt-actions">
                {STATUSES.map((s) => <Button key={s} size="sm" variant={sel.status === s ? 'primary' : 'ghost'} disabled={busy || sel.status === s} onClick={() => patch({ status: s }, `Marked as ${STATUS_LABEL[s].toLowerCase()}`)}>{STATUS_LABEL[s]}</Button>)}
              </div>
            </section>
            {sel.type === 'franchise' && can.franchises(me) && (
              <section className="pt-sec">
                <h3>Franchise onboarding</h3>
                <p className="pt-hint" style={{ marginBottom: 10 }}>Turn this enquiry into a franchise record with a checklist, documents and an approval step.</p>
                <Button onClick={startOnboarding} loading={busy}>Start onboarding</Button>
              </section>
            )}
            {sel.type === 'sponsor' && can.deals(me) && (
              <section className="pt-sec">
                <h3>Sponsor deal</h3>
                <p className="pt-hint" style={{ marginBottom: 10 }}>Turn this enquiry into a deal: qualify, send a proposal, collect the contract and first payment.</p>
                <Button onClick={startDeal} loading={busy}>Start deal</Button>
              </section>
            )}
            <section className="pt-sec">
              <h3>Contact</h3>
              <dl className="pt-dl">
                <dt>Email</dt><dd><a href={`mailto:${sel.email}`}>{sel.email}</a></dd>
                <dt>Phone</dt><dd><a href={`tel:+91${sel.phone}`}>{sel.phone}</a></dd>
                {Object.entries(sel.fields).filter(([, v]) => v).map(([k, v]) => <Fragment key={k}><dt>{FIELD_LABEL[k] ?? titleCase(k)}</dt><dd>{String(v)}</dd></Fragment>)}
              </dl>
            </section>
            <section className="pt-sec">
              <h3>Owner</h3>
              <form style={{ display: 'flex', gap: 8 }} onSubmit={(e) => { e.preventDefault(); if (owner.trim() !== (sel.assignedTo ?? '')) patch({ assignedTo: owner.trim() }, 'Owner saved'); }}>
                <input className="pt-input" aria-label="Owner name" placeholder="Who is following up?" maxLength={80} value={owner} onChange={(e) => setOwner(e.target.value)} />
                <Button type="submit" variant="ghost" disabled={busy || owner.trim() === (sel.assignedTo ?? '')}>Save</Button>
              </form>
            </section>
            <section className="pt-sec">
              <h3>Notes</h3>
              <form onSubmit={(e) => { e.preventDefault(); if (note.trim()) patch({ note: note.trim() }, 'Note added'); }} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                <textarea className="pt-textarea" aria-label="New note" placeholder="Add what you discussed or what happens next" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} style={{ minHeight: 80 }} />
                <div><Button type="submit" size="sm" disabled={!note.trim()} loading={busy}>Add note</Button></div>
              </form>
              {sel.notes.length === 0 ? <p className="pt-hint">No notes yet.</p> : (
                <ol className="pt-timeline">{[...sel.notes].reverse().map((n, i) => <li key={i}>{n.text}<small>{fmtDateTime(n.at)}</small></li>)}</ol>
              )}
            </section>
          </>
        )}
      </Drawer>
    </>
  );
}
