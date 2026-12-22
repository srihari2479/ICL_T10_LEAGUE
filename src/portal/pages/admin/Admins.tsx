import { useEffect, useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import QRCode from 'qrcode';
import { api, ApiError } from '../../api';
import { Button, Chip, CopyButton, Dialog, Drawer, Empty, ErrorState, Field, fmtDate, SkeletonRows, useAsync, useDocTitle, useToast } from '../../ui';
import { ADMIN_TYPES, can, typeLabel, useAdmin } from './ctx';

interface AdminRow { id: string; email: string; name: string; adminType?: string; isMain: boolean; disabled: boolean; createdAt: string }
const gen = () => { const c = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789'; const a = new Uint32Array(16); crypto.getRandomValues(a); return Array.from(a, (n) => c[n % c.length]).join('') + '-7'; };

function Secret({ url, secret }: { url: string; secret: string }) {
  const [img, setImg] = useState('');
  useEffect(() => { QRCode.toDataURL(url, { width: 300, margin: 1 }).then(setImg); }, [url]);
  return (
    <div className="pt-secret">
      {img && <img src={img} alt="QR code to add this account to an authenticator app" />}
      <div style={{ flex: 1, minWidth: 220 }}>
        <b>Set up their authenticator</b>
        <p className="pt-hint">Scan the code with Google Authenticator or a similar app. Or type this key in by hand.</p>
        <code>{secret}</code><CopyButton text={secret} label="Copy key" />
      </div>
    </div>
  );
}

export default function Admins() {
  useDocTitle('Admin team');
  const { me } = useAdmin();
  const toast = useToast();
  const { loading, data, error, reload } = useAsync(() => api<{ items: AdminRow[] }>('/admin/users'), []);
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState({ name: '', email: '', password: '', adminType: '' });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [made, setMade] = useState<{ email: string; secret: string; url: string; password: string } | null>(null);
  const [toggle, setToggle] = useState<AdminRow | null>(null);

  if (!can.admins(me)) return <Navigate to="/admin" replace />;

  function openAdd() { setF({ name: '', email: '', password: gen(), adminType: '' }); setErrs({}); setMade(null); setAdding(true); }
  async function create(e: FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (f.name.trim().length < 2) er.name = 'Enter their full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) er.email = 'Enter a valid work email.';
    if (f.password.length < 12) er.password = 'Use at least 12 characters.';
    if (!f.adminType) er.adminType = 'Choose what they will manage.';
    setErrs(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const r = await api<{ id: string; mfaSecret: string; otpauthUrl: string }>('/admin/users', { body: { ...f, name: f.name.trim(), email: f.email.trim() } });
      setMade({ email: f.email.trim(), secret: r.mfaSecret, url: r.otpauthUrl, password: f.password });
      reload(); toast('Admin account created');
    } catch (err) {
      const a = err as ApiError;
      if (a.status === 409) setErrs({ email: 'An admin with this email already exists.' }); else if (Object.keys(a.fields).length) setErrs(a.fields); else toast(a.message, 'bad');
    } finally { setBusy(false); }
  }
  async function flip() {
    if (!toggle) return;
    setBusy(true);
    try { await api(`/admin/users/${toggle.id}`, { method: 'PATCH', body: { disabled: !toggle.disabled } }); toast(toggle.disabled ? `${toggle.name} can sign in again` : `${toggle.name} is disabled and signed out`); setToggle(null); reload(); }
    catch (e) { toast((e as ApiError).message, 'bad'); }
    finally { setBusy(false); }
  }
  const set = (k: string, v: string) => { setF((o) => ({ ...o, [k]: v })); setErrs((e) => ({ ...e, [k]: '' })); };

  return (
    <>
      <div className="pt-page-head">
        <div><h1 className="pt-h1">Admin team</h1><p className="pt-lede">Each admin sees only their own area. New admins start with no access beyond their type.</p></div>
        <Button onClick={openAdd}><i className="bi bi-plus-lg" aria-hidden="true" /> Add admin</Button>
      </div>
      <section className="pt-tablecard">
        {error ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? <SkeletonRows rows={4} cols={4} /> : !data?.items.length ? <Empty title="No admins" /> : (
          <div className="pt-tablewrap">
            <table className="pt-table" style={{ minWidth: 640 }}>
              <thead><tr><th>Admin</th><th>Manages</th><th>Status</th><th>Added</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
              <tbody>
                {data.items.map((a) => (
                  <tr key={a.id} style={{ cursor: 'default' }}>
                    <td className="who"><b>{a.name}{a.id === me.id ? ' (you)' : ''}</b><small>{a.email}</small></td>
                    <td>{a.isMain ? 'Everything (main admin)' : typeLabel(a.adminType)}</td>
                    <td><Chip status={a.disabled ? 'disabled' : 'active'} /></td>
                    <td className="pt-time">{fmtDate(a.createdAt)}</td>
                    <td style={{ textAlign: 'right' }}>{!a.isMain && <Button variant={a.disabled ? 'ghost' : 'danger'} size="sm" onClick={() => setToggle(a)}>{a.disabled ? 'Enable' : 'Disable'}</Button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Drawer open={adding} onClose={() => !busy && setAdding(false)} title={made ? 'Admin created' : 'Add an admin'}>
        {made ? (
          <>
            <div className="pt-note"><b>Share these once, then close this panel.</b>The authenticator key is never shown again.</div>
            <dl className="pt-dl"><dt>Email</dt><dd>{made.email}</dd><dt>Password</dt><dd><code>{made.password}</code> <CopyButton text={made.password} /></dd></dl>
            <Secret url={made.url} secret={made.secret} />
            <div><Button onClick={() => setAdding(false)}>Done</Button></div>
          </>
        ) : (
          <form onSubmit={create} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <Field label="Full name" error={errs.name}>{(a) => <input className="pt-input" id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} data-autofocus value={f.name} onChange={(e) => set('name', e.target.value)} />}</Field>
            <Field label="Work email" error={errs.email}>{(a) => <input className="pt-input" id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} type="email" value={f.email} onChange={(e) => set('email', e.target.value)} />}</Field>
            <Field label="What will they manage?" error={errs.adminType}>{(a) => (
              <select className="pt-select" id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} value={f.adminType} onChange={(e) => set('adminType', e.target.value)}>
                <option value="" disabled>Choose a type</option>{ADMIN_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>)}
            </Field>
            <Field label="Temporary password" error={errs.password} hint="At least 12 characters. They should change it after the first sign-in.">{(a) => (
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="pt-input" id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} value={f.password} onChange={(e) => set('password', e.target.value)} autoComplete="off" />
                <Button type="button" variant="ghost" onClick={() => set('password', gen())}>Generate</Button>
              </div>)}
            </Field>
            <div className="pt-actions"><Button type="submit" loading={busy}>Create admin</Button><Button type="button" variant="ghost" onClick={() => setAdding(false)} disabled={busy}>Cancel</Button></div>
          </form>
        )}
      </Drawer>

      <Dialog open={!!toggle} onClose={() => !busy && setToggle(null)} title={toggle?.disabled ? 'Enable this admin?' : 'Disable this admin?'}
        actions={<><Button variant="ghost" onClick={() => setToggle(null)} disabled={busy}>Cancel</Button><Button variant={toggle?.disabled ? 'primary' : 'danger'} loading={busy} onClick={flip}>{toggle?.disabled ? 'Enable' : 'Disable'}</Button></>}>
        <p>{toggle?.disabled ? `${toggle?.name} will be able to sign in again.` : `${toggle?.name} will be signed out right away and cannot sign in until you enable them again.`}</p>
      </Dialog>
    </>
  );
}
