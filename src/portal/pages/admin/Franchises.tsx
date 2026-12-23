import { Fragment, useEffect, useRef, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { api, apiBlob, ApiError } from '../../api';
import { Button, Chip, Dialog, Drawer, Empty, ErrorState, fmtDateTime, Pager, SkeletonRows, timeAgo, useAsync, useDocTitle, useToast } from '../../ui';
import { fmtSize } from '../player/model';
import { can, useAdmin } from './ctx';

interface Doc { id: string; kind: string; filename: string; size: number; mime: string; uploadedAt: string }
interface Franchise {
  _id: string; name: string; state: string; status: 'ONBOARDING' | 'PENDING_APPROVAL' | 'ACTIVE';
  owner: { name: string; email: string; phone: string }; checklist: Record<string, boolean>; documents: Doc[];
  notes: { text: string; at: string }[]; updatedAt: string; activatedAt?: string;
}
const CHECKS: { key: string; label: string; hint: string }[] = [
  { key: 'qualified', label: 'Qualified', hint: 'Budget, intent and conflicts have been checked' },
  { key: 'documents', label: 'Compliance documents collected', hint: 'Identity, company and address proofs are uploaded below' },
  { key: 'agreement', label: 'Agreement signed', hint: 'The signed copy is uploaded below' },
  { key: 'payment', label: 'First payment received', hint: 'Milestone payment has been recorded' },
];
const KINDS: Record<string, string> = { compliance: 'Compliance', agreement: 'Agreement', payment: 'Payment proof' };
const STATUSES = ['ONBOARDING', 'PENDING_APPROVAL', 'ACTIVE'];
const LABEL: Record<string, string> = { ONBOARDING: 'Onboarding', PENDING_APPROVAL: 'Awaiting approval', ACTIVE: 'Active' };
const done = (f: Franchise) => CHECKS.filter((c) => f.checklist[c.key]).length;

export default function Franchises() {
  useDocTitle('Franchises');
  const { me, reloadStats } = useAdmin();
  const toast = useToast();
  const [sp, setSp] = useSearchParams();
  const status = sp.get('status') ?? '';
  const page = Number(sp.get('page') ?? 1) || 1;
  const openId = sp.get('open');
  const [sel, setSel] = useState<Franchise | null>(null);
  const [busy, setBusy] = useState(false);
  const [owner, setOwner] = useState({ name: '', email: '', phone: '' });
  const [ownerErr, setOwnerErr] = useState('');
  const [note, setNote] = useState('');
  const [kind, setKind] = useState('compliance');
  const [ask, setAsk] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const { loading, data, error, reload } = useAsync(() => api<{ items: Franchise[]; total: number; pageSize: number }>('/admin/franchises', { query: { status, page, pageSize: 20 } }), [status, page]);
  const setParam = (k: string, v: string) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); if (k !== 'page') n.delete('page'); setSp(n, { replace: true }); };

  const show = (f: Franchise) => { setSel(f); setOwner({ ...f.owner }); setOwnerErr(''); setNote(''); };
  useEffect(() => {
    if (!openId) return;
    api<Franchise>(`/admin/franchises/${openId}`).then(show).catch(() => toast('Could not open that franchise', 'bad'));
    const n = new URLSearchParams(sp); n.delete('open'); setSp(n, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId]);

  if (!can.franchises(me)) return <Navigate to="/admin" replace />;

  const refresh = async (id: string) => { const f = await api<Franchise>(`/admin/franchises/${id}`); setSel(f); reload(); reloadStats(); return f; };
  async function run(fn: () => Promise<unknown>, ok?: string) {
    if (!sel) return;
    setBusy(true);
    try { await fn(); await refresh(sel._id); if (ok) toast(ok); return true; }
    catch (e) { toast((e as ApiError).message, 'bad'); return false; }
    finally { setBusy(false); }
  }
  const locked = !!sel && sel.status !== 'ONBOARDING';
  const complete = !!sel && done(sel) === CHECKS.length && !!sel.owner.name && !!sel.owner.email;
  const ownerDirty = !!sel && (owner.name !== sel.owner.name || owner.email !== sel.owner.email || owner.phone !== sel.owner.phone);

  async function saveOwner() {
    if (!owner.name.trim() || owner.name.trim().length < 2) return setOwnerErr('Enter the owner\u2019s name');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(owner.email.trim())) return setOwnerErr('Enter a valid email, the owner will sign in with it');
    if (!/^[6-9]\d{9}$/.test(owner.phone.trim())) return setOwnerErr('Enter a valid 10-digit mobile number');
    setOwnerErr('');
    await run(() => api(`/admin/franchises/${sel!._id}`, { method: 'PATCH', body: { owner: { name: owner.name.trim(), email: owner.email.trim(), phone: owner.phone.trim() } } }), 'Owner details saved');
  }
  async function upload(f?: File) {
    if (!f || !sel) return;
    const fd = new FormData(); fd.append('file', f);
    await run(() => api(`/admin/franchises/${sel._id}/documents`, { method: 'POST', query: { kind }, form: fd }), 'Document added');
    if (file.current) file.current.value = '';
  }
  async function view(d: Doc) {
    try { const url = URL.createObjectURL(await apiBlob(`/admin/franchises/${sel!._id}/documents/${d.id}`)); window.open(url, '_blank', 'noopener'); setTimeout(() => URL.revokeObjectURL(url), 60_000); }
    catch (e) { toast((e as ApiError).message, 'bad'); }
  }

  return (
    <>
      <div><h1 className="pt-h1">Franchises</h1><p className="pt-lede">Onboard each franchise owner. Activation needs a complete checklist and approval from the main admin. Start from an enquiry on the Enquiries page.</p></div>
      <section className="pt-tablecard">
        <div className="pt-toolbar">
          <div className="pt-tabs" role="group" aria-label="Status">
            <button aria-pressed={!status} onClick={() => setParam('status', '')}>All</button>
            {STATUSES.map((s) => <button key={s} aria-pressed={status === s} onClick={() => setParam('status', s)}>{LABEL[s]}</button>)}
          </div>
        </div>
        {error ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? <SkeletonRows rows={5} cols={5} /> : !data?.items.length ? (
          <Empty icon="bi-flag" title={status ? 'No franchises with this status' : 'No franchises yet'} text={status ? 'Try a different status.' : 'Open a franchise enquiry and choose Start onboarding to create the first one.'} action={status ? <Button variant="ghost" onClick={() => setParam('status', '')}>Show all</Button> : undefined} />
        ) : (
          <>
            <div className="pt-tablewrap" style={{ opacity: loading ? .6 : 1 }}>
              <table className="pt-table">
                <thead><tr><th>Franchise</th><th>Owner</th><th>Checklist</th><th>Status</th><th>Updated</th></tr></thead>
                <tbody>
                  {data.items.map((f) => (
                    <tr key={f._id} tabIndex={0} onClick={() => show(f)} onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); show(f); } }} aria-label={`Open franchise ${f.name}`}>
                      <td className="who"><b>{f.name}</b><small>{f.state}</small></td>
                      <td className="who"><b>{f.owner.name}</b><small>{f.owner.email}</small></td>
                      <td>{done(f)} of {CHECKS.length} done</td>
                      <td><Chip status={f.status} /></td>
                      <td className="pt-time" title={fmtDateTime(f.updatedAt)}>{timeAgo(f.updatedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pager page={page} pageSize={data.pageSize} total={data.total} onPage={(p) => setParam('page', String(p))} />
          </>
        )}
      </section>

      <Drawer open={!!sel} onClose={() => setSel(null)} title={sel?.name ?? ''} subtitle={sel && <><Chip status={sel.status} /><span>{sel.state}</span></>}
        footer={sel && sel.status === 'ONBOARDING' ? (
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <Button disabled={!complete || busy} onClick={() => setAsk(true)}>Request activation</Button>
            {!complete && <span className="pt-hint">Finish the checklist and owner details first.</span>}
          </div>
        ) : undefined}>
        {sel && (
          <>
            {sel.status === 'PENDING_APPROVAL' && <p className="pt-banner pt-banner--warn" role="status">Waiting for the main admin to approve. Details are locked until they decide.</p>}
            {sel.status === 'ACTIVE' && <p className="pt-banner pt-banner--ok" role="status">Active{sel.activatedAt ? ` since ${fmtDateTime(sel.activatedAt)}` : ''}. The owner can sign in with {sel.owner.email}.</p>}
            <section className="pt-sec">
              <h3>Checklist <span className="pt-hint">({done(sel)} of {CHECKS.length})</span></h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {CHECKS.map((c) => (
                  <label key={c.key} className="pt-check">
                    <input type="checkbox" checked={!!sel.checklist[c.key]} disabled={locked || busy} onChange={(e) => run(() => api(`/admin/franchises/${sel._id}`, { method: 'PATCH', body: { checklist: { [c.key]: e.target.checked } } }))} />
                    <span><b>{c.label}</b><br /><span className="pt-hint">{c.hint}</span></span>
                  </label>
                ))}
              </div>
            </section>
            <section className="pt-sec">
              <h3>Owner</h3>
              <form onSubmit={(e) => { e.preventDefault(); saveOwner(); }} style={{ display: 'flex', flexDirection: 'column', gap: 8 }} noValidate>
                <input className="pt-input" aria-label="Owner name" placeholder="Owner name" maxLength={80} disabled={locked} value={owner.name} onChange={(e) => { setOwner({ ...owner, name: e.target.value }); setOwnerErr(''); }} />
                <input className="pt-input" type="email" aria-label="Owner email" placeholder="Owner email (used to sign in)" maxLength={100} disabled={locked} value={owner.email} onChange={(e) => { setOwner({ ...owner, email: e.target.value }); setOwnerErr(''); }} />
                <input className="pt-input" inputMode="tel" aria-label="Owner mobile number" placeholder="10-digit mobile number" maxLength={10} disabled={locked} value={owner.phone} onChange={(e) => { setOwner({ ...owner, phone: e.target.value.replace(/\D/g, '') }); setOwnerErr(''); }} />
                {ownerErr && <p className="pt-error" role="alert">{ownerErr}</p>}
                {!locked && <div><Button type="submit" variant="ghost" size="sm" disabled={!ownerDirty} loading={busy}>Save owner</Button></div>}
              </form>
            </section>
            <section className="pt-sec">
              <h3>Documents</h3>
              {!locked && (
                <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                  <select className="pt-select" aria-label="Document type" value={kind} onChange={(e) => setKind(e.target.value)} style={{ maxWidth: 190 }}>
                    {Object.entries(KINDS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                  <input ref={file} type="file" hidden accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={(e) => upload(e.target.files?.[0])} />
                  <Button variant="ghost" loading={busy} onClick={() => file.current?.click()}><i className="bi bi-upload" aria-hidden="true" /> Upload file</Button>
                </div>
              )}
              {sel.documents.length === 0 ? <p className="pt-hint">No documents yet. PDF, JPG or PNG up to 5 MB.</p> : (
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {sel.documents.map((d) => (
                    <li key={d.id} style={{ display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
                      <span><b>{KINDS[d.kind] ?? d.kind}</b> <span className="pt-hint">{d.filename} · {fmtSize(d.size)}</span></span>
                      <span style={{ display: 'flex', gap: 6 }}>
                        <Button size="sm" variant="ghost" onClick={() => view(d)}>View</Button>
                        {!locked && <Button size="sm" variant="quiet" disabled={busy} onClick={() => run(() => api(`/admin/franchises/${sel._id}/documents/${d.id}`, { method: 'DELETE' }), 'Document removed')} aria-label={`Remove ${d.filename}`}>Remove</Button>}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section className="pt-sec">
              <h3>Notes</h3>
              <form onSubmit={(e) => { e.preventDefault(); if (note.trim()) run(() => api(`/admin/franchises/${sel._id}`, { method: 'PATCH', body: { note: note.trim() } }), 'Note added').then((ok) => ok && setNote('')); }} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                <textarea className="pt-textarea" aria-label="New note" placeholder="Add what you discussed or what happens next" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} style={{ minHeight: 80 }} />
                <div><Button type="submit" size="sm" disabled={!note.trim()} loading={busy}>Add note</Button></div>
              </form>
              {sel.notes.length === 0 ? <p className="pt-hint">No notes yet.</p> : <ol className="pt-timeline">{[...sel.notes].reverse().map((n, i) => <Fragment key={i}><li>{n.text}<small>{fmtDateTime(n.at)}</small></li></Fragment>)}</ol>}
            </section>
          </>
        )}
      </Drawer>

      <Dialog open={ask} onClose={() => !busy && setAsk(false)} title="Request activation"
        actions={<><Button variant="ghost" onClick={() => setAsk(false)} disabled={busy}>Cancel</Button><Button loading={busy} onClick={async () => { if (await run(() => api(`/admin/franchises/${sel!._id}/request-activation`, { method: 'POST' }), 'Sent to the main admin for approval')) setAsk(false); }}>Send for approval</Button></>}>
        <p>The main admin will review {sel?.name}. Once approved, {sel?.owner.name} can sign in with {sel?.owner.email}. Details stay locked while they decide.</p>
      </Dialog>
    </>
  );
}
