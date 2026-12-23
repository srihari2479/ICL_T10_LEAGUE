import { Fragment, useEffect, useRef, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { api, apiBlob, ApiError } from '../../api';
import { Button, Chip, Dialog, Drawer, Empty, ErrorState, fmtDate, fmtDateTime, Pager, SkeletonRows, timeAgo, useAsync, useDocTitle, useToast } from '../../ui';
import { fmtSize } from '../player/model';
import { can, useAdmin } from './ctx';

interface Item { item: string; qty: number; amount: number }
interface Deal {
  _id: string; brand: string; stage: string; contact: { name: string; email: string; phone: string };
  qualification: { category: string; budget: number; conflictChecked: boolean; conflictNote: string };
  proposal?: { items: Item[]; total: number; validUntil: string };
  documents: { id: string; filename: string; size: number }[];
  invoice?: { number: string; amount: number; issuedAt: string };
  payments: { id: string; amount: number; date: string; reference: string }[]; paid: number;
  notes: { text: string; at: string }[]; updatedAt: string; activatedAt?: string; lostReason?: string;
}
const STAGES = ['QUALIFYING', 'PROPOSAL', 'AWAITING_APPROVAL', 'CONTRACT', 'INVOICED', 'ACTIVE', 'LOST'];
const LABEL: Record<string, string> = { QUALIFYING: 'Qualifying', PROPOSAL: 'Proposal', AWAITING_APPROVAL: 'Awaiting approval', CONTRACT: 'Contract', INVOICED: 'Invoiced', ACTIVE: 'Active', LOST: 'Lost' };
const rupee = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
const today = () => new Date().toISOString().slice(0, 10);
const plus = (d: number) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);

export default function Deals() {
  useDocTitle('Sponsor deals');
  const { me, reloadStats } = useAdmin();
  const toast = useToast();
  const [sp, setSp] = useSearchParams();
  const stage = sp.get('stage') ?? '';
  const page = Number(sp.get('page') ?? 1) || 1;
  const openId = sp.get('open');
  const [sel, setSel] = useState<Deal | null>(null);
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState({ brand: '', name: '', email: '', phone: '', category: '', budget: '', conflictChecked: false, conflictNote: '' });
  const [infoErr, setInfoErr] = useState('');
  const [items, setItems] = useState<{ item: string; qty: string; amount: string }[]>([]);
  const [valid, setValid] = useState(plus(14));
  const [pay, setPay] = useState({ amount: '', date: today(), reference: '' });
  const [payErr, setPayErr] = useState('');
  const [note, setNote] = useState('');
  const [lost, setLost] = useState(false);
  const [reason, setReason] = useState('');
  const file = useRef<HTMLInputElement>(null);

  const { loading, data, error, reload } = useAsync(() => api<{ items: Deal[]; total: number; pageSize: number }>('/admin/deals', { query: { stage, page, pageSize: 20 } }), [stage, page]);
  const setParam = (k: string, v: string) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); if (k !== 'page') n.delete('page'); setSp(n, { replace: true }); };

  const show = (d: Deal) => {
    setSel(d); setNote(''); setInfoErr(''); setPayErr(''); setPay({ amount: '', date: today(), reference: '' });
    setInfo({ brand: d.brand, name: d.contact.name, email: d.contact.email, phone: d.contact.phone, category: d.qualification.category, budget: d.qualification.budget ? String(d.qualification.budget) : '', conflictChecked: d.qualification.conflictChecked, conflictNote: d.qualification.conflictNote });
    setItems(d.proposal?.items.map((i) => ({ item: i.item, qty: String(i.qty), amount: String(i.amount) })) ?? [{ item: '', qty: '1', amount: '' }]);
    setValid(d.proposal?.validUntil ?? plus(14));
  };
  useEffect(() => {
    if (!openId) return;
    api<Deal>(`/admin/deals/${openId}`).then(show).catch(() => toast('Could not open that deal', 'bad'));
    const n = new URLSearchParams(sp); n.delete('open'); setSp(n, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId]);

  if (!can.deals(me)) return <Navigate to="/admin" replace />;

  async function run(fn: () => Promise<unknown>, ok?: string): Promise<boolean> {
    if (!sel) return false;
    setBusy(true);
    try {
      await fn();
      const d = await api<Deal>(`/admin/deals/${sel._id}`); setSel(d); reload(); reloadStats();
      if (ok) toast(ok);
      return true;
    } catch (e) { toast((e as ApiError).message, 'bad'); return false; }
    finally { setBusy(false); }
  }
  const patch = (body: unknown, ok?: string) => run(() => api(`/admin/deals/${sel!._id}`, { method: 'PATCH', body }), ok);
  const detailsBody = () => ({ brand: info.brand.trim(), contact: { name: info.name.trim(), email: info.email.trim(), phone: info.phone.trim() }, qualification: { category: info.category.trim(), budget: Number(info.budget) || 0, conflictChecked: info.conflictChecked, conflictNote: info.conflictNote.trim() } });
  function checkInfo(): boolean {
    if (info.brand.trim().length < 2) return (setInfoErr('Enter the brand name'), false);
    if (info.name.trim().length < 2) return (setInfoErr('Enter the contact name'), false);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email.trim())) return (setInfoErr('Enter a valid contact email, the sponsor will sign in with it'), false);
    if (!/^[6-9]\d{9}$/.test(info.phone.trim())) return (setInfoErr('Enter a valid 10-digit mobile number'), false);
    if (info.category.trim().length < 2) return (setInfoErr('Enter the brand category'), false);
    setInfoErr(''); return true;
  }
  const lines = items.map((i) => ({ item: i.item.trim(), qty: Number(i.qty), amount: Number(i.amount) }));
  const linesOk = lines.length > 0 && lines.every((l) => l.item.length >= 2 && Number.isInteger(l.qty) && l.qty >= 1 && l.amount >= 1);
  const total = lines.reduce((n, l) => n + (l.qty > 0 && l.amount > 0 ? l.qty * l.amount : 0), 0);
  const editInfo = sel?.stage === 'QUALIFYING' || sel?.stage === 'PROPOSAL' || sel?.stage === 'CONTRACT' || sel?.stage === 'INVOICED';
  const due = sel?.invoice ? sel.invoice.amount - sel.paid : 0;

  async function view(id: string) {
    try { const url = URL.createObjectURL(await apiBlob(`/admin/deals/${sel!._id}/documents/${id}`)); window.open(url, '_blank', 'noopener'); setTimeout(() => URL.revokeObjectURL(url), 60_000); }
    catch (e) { toast((e as ApiError).message, 'bad'); }
  }
  async function addPayment() {
    const amount = Number(pay.amount);
    if (!(amount > 0)) return setPayErr('Enter the amount received');
    if (amount > due) return setPayErr(`Only ${rupee(due)} is still due`);
    if (pay.reference.trim().length < 2) return setPayErr('Enter the bank reference or UTR');
    setPayErr('');
    if (await run(() => api(`/admin/deals/${sel!._id}/payments`, { method: 'POST', body: { amount, date: pay.date, reference: pay.reference.trim() } }), 'Payment recorded')) setPay({ amount: '', date: today(), reference: '' });
  }

  return (
    <>
      <div><h1 className="pt-h1">Sponsor deals</h1><p className="pt-lede">Take a brand from enquiry to signed contract and first payment. Start a deal from a partnership enquiry on the Enquiries page.</p></div>
      <section className="pt-tablecard">
        <div className="pt-toolbar">
          <div className="pt-tabs" role="group" aria-label="Stage">
            <button aria-pressed={!stage} onClick={() => setParam('stage', '')}>All</button>
            {STAGES.map((s) => <button key={s} aria-pressed={stage === s} onClick={() => setParam('stage', s)}>{LABEL[s]}</button>)}
          </div>
        </div>
        {error ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? <SkeletonRows rows={5} cols={5} /> : !data?.items.length ? (
          <Empty icon="bi-briefcase" title={stage ? 'No deals at this stage' : 'No deals yet'} text={stage ? 'Try a different stage.' : 'Open a partnership enquiry and choose Start deal to create the first one.'} action={stage ? <Button variant="ghost" onClick={() => setParam('stage', '')}>Show all</Button> : undefined} />
        ) : (
          <>
            <div className="pt-tablewrap" style={{ opacity: loading ? .6 : 1 }}>
              <table className="pt-table">
                <thead><tr><th>Brand</th><th>Contact</th><th>Value</th><th>Stage</th><th>Updated</th></tr></thead>
                <tbody>
                  {data.items.map((d) => (
                    <tr key={d._id} tabIndex={0} onClick={() => show(d)} onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); show(d); } }} aria-label={`Open deal ${d.brand}`}>
                      <td className="who"><b>{d.brand}</b><small>{d.qualification.category}</small></td>
                      <td className="who"><b>{d.contact.name}</b><small>{d.contact.email}</small></td>
                      <td>{d.proposal ? rupee(d.proposal.total) : d.qualification.budget ? <span className="pt-hint">Budget {rupee(d.qualification.budget)}</span> : '-'}</td>
                      <td><Chip status={d.stage} /></td>
                      <td className="pt-time" title={fmtDateTime(d.updatedAt)}>{timeAgo(d.updatedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pager page={page} pageSize={data.pageSize} total={data.total} onPage={(p) => setParam('page', String(p))} />
          </>
        )}
      </section>

      <Drawer open={!!sel} onClose={() => setSel(null)} title={sel?.brand ?? ''} subtitle={sel && <><Chip status={sel.stage} />{sel.proposal && <span>{rupee(sel.proposal.total)}</span>}</>}>
        {sel && (
          <>
            {sel.stage === 'AWAITING_APPROVAL' && <p className="pt-banner pt-banner--warn" role="status">Waiting for the main admin to approve this proposal. Details are locked until they decide.</p>}
            {sel.stage === 'ACTIVE' && <p className="pt-banner pt-banner--ok" role="status">Active since {fmtDate(sel.activatedAt)}. {sel.contact.name} can sign in with {sel.contact.email}.</p>}
            {sel.stage === 'LOST' && <p className="pt-banner pt-banner--warn" role="status">Marked as lost: {sel.lostReason}</p>}

            <section className="pt-sec">
              <h3>Brand and qualification</h3>
              <form onSubmit={(e) => { e.preventDefault(); if (checkInfo()) patch(detailsBody(), 'Details saved'); }} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <input className="pt-input" aria-label="Brand" placeholder="Brand" maxLength={120} disabled={!editInfo} value={info.brand} onChange={(e) => { setInfo({ ...info, brand: e.target.value }); setInfoErr(''); }} />
                <input className="pt-input" aria-label="Category" placeholder="Category, for example Beverages" maxLength={120} disabled={!editInfo} value={info.category} onChange={(e) => { setInfo({ ...info, category: e.target.value }); setInfoErr(''); }} />
                <input className="pt-input" inputMode="numeric" aria-label="Budget in rupees" placeholder="Budget in rupees" disabled={!editInfo} value={info.budget} onChange={(e) => { setInfo({ ...info, budget: e.target.value.replace(/\D/g, '') }); setInfoErr(''); }} />
                <input className="pt-input" aria-label="Contact name" placeholder="Contact name" maxLength={80} disabled={!editInfo} value={info.name} onChange={(e) => { setInfo({ ...info, name: e.target.value }); setInfoErr(''); }} />
                <input className="pt-input" type="email" aria-label="Contact email" placeholder="Contact email (used to sign in)" maxLength={100} disabled={!editInfo} value={info.email} onChange={(e) => { setInfo({ ...info, email: e.target.value }); setInfoErr(''); }} />
                <input className="pt-input" inputMode="tel" aria-label="Contact mobile number" placeholder="10-digit mobile number" maxLength={10} disabled={!editInfo} value={info.phone} onChange={(e) => { setInfo({ ...info, phone: e.target.value.replace(/\D/g, '') }); setInfoErr(''); }} />
                <label className="pt-check"><input type="checkbox" checked={info.conflictChecked} disabled={!editInfo} onChange={(e) => setInfo({ ...info, conflictChecked: e.target.checked })} /><span><b>Conflict check done</b><br /><span className="pt-hint">No rival brand in the same category already holds this inventory</span></span></label>
                <input className="pt-input" aria-label="Conflict check note" placeholder="Conflict check note (optional)" maxLength={500} disabled={!editInfo} value={info.conflictNote} onChange={(e) => setInfo({ ...info, conflictNote: e.target.value })} />
                {infoErr && <p className="pt-error" role="alert">{infoErr}</p>}
                {editInfo && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Button type="submit" variant="ghost" size="sm" loading={busy}>Save details</Button>
                  {sel.stage === 'QUALIFYING' && <Button size="sm" disabled={busy} onClick={async () => { if (checkInfo() && await patch(detailsBody())) await run(() => api(`/admin/deals/${sel._id}/qualify`, { method: 'POST' }), 'Moved to proposal'); }}>Move to proposal</Button>}
                </div>}
              </form>
            </section>

            {(sel.stage === 'PROPOSAL' || sel.proposal) && (
              <section className="pt-sec">
                <h3>Proposal and quote</h3>
                {sel.stage === 'PROPOSAL' ? (
                  <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {items.map((it, i) => (
                        <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 64px 110px 32px', gap: 6 }}>
                          <input className="pt-input" aria-label={`Item ${i + 1}`} placeholder="Item, for example Jersey branding" maxLength={120} value={it.item} onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, item: e.target.value } : x)))} />
                          <input className="pt-input" aria-label={`Quantity ${i + 1}`} inputMode="numeric" value={it.qty} onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, qty: e.target.value.replace(/\D/g, '') } : x)))} />
                          <input className="pt-input" aria-label={`Amount each ${i + 1}`} inputMode="numeric" placeholder="₹ each" value={it.amount} onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, amount: e.target.value.replace(/\D/g, '') } : x)))} />
                          <button type="button" className="pt-iconbtn" aria-label={`Remove item ${i + 1}`} disabled={items.length === 1} onClick={() => setItems(items.filter((_, j) => j !== i))}><i className="bi bi-x-lg" aria-hidden="true" /></button>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '10px 0' }}>
                      <Button variant="quiet" size="sm" disabled={items.length >= 20} onClick={() => setItems([...items, { item: '', qty: '1', amount: '' }])}>+ Add item</Button>
                      <b>Total {rupee(total)}</b>
                    </div>
                    <label className="pt-hint" htmlFor="dealValid">Valid until</label>
                    <input id="dealValid" className="pt-input" type="date" min={today()} value={valid} onChange={(e) => setValid(e.target.value)} style={{ maxWidth: 200, marginBottom: 10 }} />
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <Button variant="ghost" size="sm" disabled={!linesOk || !valid || busy} onClick={() => run(() => api(`/admin/deals/${sel._id}/proposal`, { method: 'PUT', body: { items: lines, validUntil: valid } }), 'Proposal saved')}>Save proposal</Button>
                      <Button size="sm" disabled={!linesOk || !valid || busy} onClick={async () => {
                        setBusy(true);
                        try {
                          await api(`/admin/deals/${sel._id}/proposal`, { method: 'PUT', body: { items: lines, validUntil: valid } });
                          const r = await api<{ approvalId: string | null }>(`/admin/deals/${sel._id}/send-proposal`, { method: 'POST' });
                          setSel(await api<Deal>(`/admin/deals/${sel._id}`)); reload(); reloadStats();
                          toast(r.approvalId ? 'Sent to the main admin for approval' : 'Proposal sent, ready for the contract');
                        } catch (e) { toast((e as ApiError).message, 'bad'); } finally { setBusy(false); }
                      }}>Send proposal</Button>
                    </div>
                    <p className="pt-hint" style={{ marginTop: 8 }}>Large proposals need the main admin&apos;s approval before the contract stage.</p>
                  </>
                ) : sel.proposal && (
                  <>
                    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {sel.proposal.items.map((i, k) => <li key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}><span>{i.item} <span className="pt-hint">{i.qty} × {rupee(i.amount)}</span></span><span>{rupee(i.qty * i.amount)}</span></li>)}
                      <li style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--line)', paddingTop: 8 }}><b>Total</b><b>{rupee(sel.proposal.total)}</b></li>
                    </ul>
                    <p className="pt-hint">Valid until {fmtDate(sel.proposal.validUntil)}</p>
                  </>
                )}
              </section>
            )}

            {(sel.stage === 'CONTRACT' || sel.documents.length > 0) && (
              <section className="pt-sec">
                <h3>Signed contract</h3>
                {sel.stage === 'CONTRACT' && (
                  <div style={{ marginBottom: 10 }}>
                    <input ref={file} type="file" hidden accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const fd = new FormData(); fd.append('file', f); await run(() => api(`/admin/deals/${sel._id}/documents`, { method: 'POST', form: fd }), 'Contract uploaded'); if (file.current) file.current.value = ''; }} />
                    <Button variant="ghost" loading={busy} onClick={() => file.current?.click()}><i className="bi bi-upload" aria-hidden="true" /> Upload contract</Button>
                  </div>
                )}
                {sel.documents.length === 0 ? <p className="pt-hint">Upload the signed copy as PDF, JPG or PNG up to 5 MB.</p> : (
                  <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {sel.documents.map((d) => (
                      <li key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                        <span>{d.filename} <span className="pt-hint">{fmtSize(d.size)}</span></span>
                        <span style={{ display: 'flex', gap: 6 }}>
                          <Button size="sm" variant="ghost" onClick={() => view(d.id)}>View</Button>
                          {sel.stage === 'CONTRACT' && <Button size="sm" variant="quiet" disabled={busy} aria-label={`Remove ${d.filename}`} onClick={() => run(() => api(`/admin/deals/${sel._id}/documents/${d.id}`, { method: 'DELETE' }), 'Contract removed')}>Remove</Button>}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                {sel.stage === 'CONTRACT' && <div style={{ marginTop: 12 }}><Button disabled={!sel.documents.length || busy} onClick={() => run(() => api(`/admin/deals/${sel._id}/invoice`, { method: 'POST' }), 'Invoice created')}>Create invoice for {sel.proposal ? rupee(sel.proposal.total) : ''}</Button></div>}
              </section>
            )}

            {sel.invoice && (
              <section className="pt-sec">
                <h3>Invoice and payments</h3>
                <dl className="pt-dl">
                  <dt>Invoice</dt><dd>{sel.invoice.number}, issued {fmtDate(sel.invoice.issuedAt)}</dd>
                  <dt>Amount</dt><dd>{rupee(sel.invoice.amount)}</dd>
                  <dt>Received</dt><dd>{rupee(sel.paid)}</dd>
                  <dt>Due</dt><dd>{rupee(due)}</dd>
                </dl>
                {sel.payments.length > 0 && <ol className="pt-timeline">{sel.payments.map((p) => <Fragment key={p.id}><li>{rupee(p.amount)} · {p.reference}<small>{fmtDate(p.date)}</small></li></Fragment>)}</ol>}
                {due > 0 && (
                  <form onSubmit={(e) => { e.preventDefault(); addPayment(); }} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                    <p className="pt-hint">{sel.stage === 'INVOICED' ? 'The first payment activates the sponsor and creates their login.' : 'Record another payment.'}</p>
                    <input className="pt-input" inputMode="numeric" aria-label="Amount received" placeholder="Amount received in rupees" value={pay.amount} onChange={(e) => { setPay({ ...pay, amount: e.target.value.replace(/\D/g, '') }); setPayErr(''); }} />
                    <input className="pt-input" type="date" aria-label="Payment date" max={today()} value={pay.date} onChange={(e) => setPay({ ...pay, date: e.target.value })} />
                    <input className="pt-input" aria-label="Bank reference" placeholder="Bank reference or UTR" maxLength={80} value={pay.reference} onChange={(e) => { setPay({ ...pay, reference: e.target.value }); setPayErr(''); }} />
                    {payErr && <p className="pt-error" role="alert">{payErr}</p>}
                    <div><Button type="submit" size="sm" loading={busy}>Record payment</Button></div>
                  </form>
                )}
              </section>
            )}

            <section className="pt-sec">
              <h3>Notes</h3>
              <form onSubmit={(e) => { e.preventDefault(); if (note.trim()) patch({ note: note.trim() }, 'Note added').then((ok) => ok && setNote('')); }} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                <textarea className="pt-textarea" aria-label="New note" placeholder="Add what you discussed or what happens next" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} style={{ minHeight: 80 }} />
                <div><Button type="submit" size="sm" disabled={!note.trim()} loading={busy}>Add note</Button></div>
              </form>
              {sel.notes.length === 0 ? <p className="pt-hint">No notes yet.</p> : <ol className="pt-timeline">{[...sel.notes].reverse().map((n, i) => <Fragment key={i}><li>{n.text}<small>{fmtDateTime(n.at)}</small></li></Fragment>)}</ol>}
            </section>

            {['QUALIFYING', 'PROPOSAL', 'CONTRACT', 'INVOICED'].includes(sel.stage) && sel.payments.length === 0 && (
              <section className="pt-sec"><Button variant="danger" size="sm" onClick={() => { setReason(''); setLost(true); }}>Mark as lost</Button></section>
            )}
          </>
        )}
      </Drawer>

      <Dialog open={lost} onClose={() => !busy && setLost(false)} title="Mark deal as lost"
        actions={<><Button variant="ghost" onClick={() => setLost(false)} disabled={busy}>Back</Button><Button variant="danger" loading={busy} disabled={reason.trim().length < 3} onClick={async () => { if (await run(() => api(`/admin/deals/${sel!._id}/lost`, { method: 'POST', body: { reason: reason.trim() } }), 'Deal marked as lost')) setLost(false); }}>Mark as lost</Button></>}>
        <p>{sel?.brand} will move to Lost and the enquiry will be closed.</p>
        <textarea className="pt-textarea" data-autofocus aria-label="Reason" maxLength={500} placeholder="Why was it lost?" value={reason} onChange={(e) => setReason(e.target.value)} />
      </Dialog>
    </>
  );
}
