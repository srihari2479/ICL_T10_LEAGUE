import { Fragment, useRef, useState, type DragEvent } from 'react';
import { api, ApiError } from '../../api';
import { Button, Field, Segmented, useToast } from '../../ui';
import { cleanProfile, DOC_KINDS, PLATFORM_LABEL, fmtSize, PLAYING_ROLES, requiredDoc, STATES, validateStep, type Pathway, type PlayerDoc, type PlayerView } from './model';

const STEPS = ['Path', 'About you', 'Cricket', 'Documents', 'Review'] as const;
type Errors = Record<string, string>;
const strip = (f: Record<string, string>) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k.replace(/^profile\./, ''), v]));

function DocSlot({ kind, docs, optional, locked, onChange }: { kind: string; docs: PlayerDoc[]; optional?: boolean; locked?: boolean; onChange: (d: PlayerDoc[]) => void }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [err, setErr] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const mine = docs.filter((d) => d.kind === kind);
  const meta = DOC_KINDS[kind];

  async function upload(file: File | undefined) {
    if (!file) return;
    setErr('');
    if (!/\.(pdf|jpe?g|png)$/i.test(file.name)) { setErr('Use a PDF, JPG or PNG file.'); return; }
    if (file.size > 5 * 1024 * 1024) { setErr(`That file is ${fmtSize(file.size)}. The limit is 5 MB.`); return; }
    setBusy(true);
    try {
      const fd = new FormData(); fd.append('file', file);
      const d = await api<PlayerDoc>(`/players/me/documents?kind=${kind}`, { form: fd });
      onChange([...docs, d]);
    } catch (e) { setErr((e as ApiError).message); }
    finally { setBusy(false); if (input.current) input.current.value = ''; }
  }
  async function remove(id: string) {
    try { await api(`/players/me/documents/${id}`, { method: 'DELETE' }); onChange(docs.filter((d) => d.id !== id)); toast('File removed'); }
    catch (e) { toast((e as ApiError).message, 'bad'); }
  }
  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); upload(e.dataTransfer.files[0]); };

  return (
    <div className="pt-sec" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div><p className="pt-label">{meta.label}{optional && <span className="pt-optional"> (optional)</span>}</p><p className="pt-hint">{meta.help}</p></div>
      {mine.map((d) => (
        <div className="pt-doc" key={d.id}>
          <i className={`bi ${d.mime === 'application/pdf' ? 'bi-file-earmark-pdf' : 'bi-file-earmark-image'}`} aria-hidden="true" />
          <div><b>{d.filename}</b><small>{fmtSize(d.size)}</small></div>
          {!locked && <Button variant="quiet" size="sm" type="button" onClick={() => remove(d.id)} aria-label={`Remove ${d.filename}`}>Remove</Button>}
        </div>
      ))}
      {!locked && (mine.length === 0 || kind !== 'photo') && (
        <label className={`pt-drop ${over ? 'is-over' : ''}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}>
          <input ref={input} type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={(e) => upload(e.target.files?.[0])} />
          {busy ? <><span className="pt-spinner" aria-hidden="true" /><b>Uploading...</b></> : <><i className="bi bi-cloud-arrow-up" aria-hidden="true" /><b>{mine.length ? 'Add another file' : 'Choose a file or drop it here'}</b><span>PDF, JPG or PNG, up to 5 MB</span></>}
        </label>
      )}
      {err && <p className="pt-error" role="alert"><i className="bi bi-exclamation-circle" aria-hidden="true" /> {err}</p>}
    </div>
  );
}

export default function Wizard({ initial, prefill, startStep, onSubmitted, onSaved }: {
  initial: PlayerView | null; prefill: Record<string, string>; startStep: number; onSubmitted: (v: PlayerView) => void; onSaved: (v: PlayerView) => void;
}) {
  const toast = useToast();
  const [step, setStep] = useState(startStep);
  const [reached, setReached] = useState(initial?.status === 'DOCUMENT_QUERY' ? 4 : startStep);
  const [pathway, setPathway] = useState<Pathway | undefined>(initial?.pathway);
  const [p, setP] = useState<Record<string, any>>({ ...prefill, ...(initial?.profile ?? {}) });
  const [docs, setDocs] = useState<PlayerDoc[]>(initial?.documents ?? []);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [consent, setConsent] = useState(false);
  const [submitErr, setSubmitErr] = useState('');
  const top = useRef<HTMLDivElement>(null);

  const set = (k: string, v: unknown) => { setP((o) => ({ ...o, [k]: v })); setSaved(false); if (errors[k]) setErrors((e) => { const { [k]: _, ...r } = e; return r; }); };
  const today = new Date().toISOString().slice(0, 10);

  async function save(): Promise<PlayerView | null> {
    if (!pathway) return null;
    setSaving(true);
    try {
      const v = await api<PlayerView>('/players/me', { method: 'PUT', body: { pathway, profile: cleanProfile(p, pathway) } });
      onSaved(v); setSaved(true); return v;
    } catch (e) {
      const err = e as ApiError;
      if (Object.keys(err.fields).length) setErrors(strip(err.fields)); else toast(err.message, 'bad');
      return null;
    } finally { setSaving(false); }
  }
  const go = (n: number) => { setStep(n); setReached((r) => Math.max(r, n)); setTimeout(() => top.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 0); };

  async function next() {
    if (step === 0) { if (!pathway) { setErrors({ pathway: 'Choose one to continue.' }); return; } go(1); return; }
    if (step === 1 || step === 2) {
      const e = validateStep(step === 1 ? 'about' : 'cricket', p, pathway!);
      if (Object.keys(e).length) { setErrors(e); (document.querySelector('.is-invalid input, .is-invalid select') as HTMLElement | null)?.focus(); return; }
      setErrors({});
      if (await save()) go(step + 1);
      return;
    }
    if (step === 3) {
      if (!docs.some((d) => d.kind === requiredDoc(pathway!))) { setErrors({ docs: `Upload your ${DOC_KINDS[requiredDoc(pathway!)].label.toLowerCase()} to continue.` }); return; }
      setErrors({}); go(4);
    }
  }

  async function submit() {
    if (!consent) { setErrors({ consent: 'Tick the box to confirm your details are correct.' }); return; }
    setSaving(true); setSubmitErr('');
    try {
      if (!(await save())) { setSaving(false); return; }
      const v = await api<PlayerView>('/players/me/submit', { body: { consent: true } });
      toast('Application submitted');
      onSubmitted(v);
    } catch (e) { setSubmitErr((e as ApiError).message); }
    finally { setSaving(false); }
  }

  const bad = (k: string) => errors[k];
  const showSteps = pathway ? STEPS : STEPS.slice(0, 1);

  return (
    <section className="pt-card pt-wiz" aria-labelledby="wiz-h" ref={top} style={{ scrollMarginTop: 80 }}>
      <ol className="pt-steps" aria-label="Application steps">
        {STEPS.map((s, i) => (
          <li key={s} className={i < step ? 'is-done' : i === step ? 'is-now' : ''} aria-current={i === step ? 'step' : undefined}>
            {pathway && i <= reached && i !== step ? <button type="button" className="pt-btn--quiet" style={{ border: 0, background: 'none', padding: 0, font: 'inherit', color: 'inherit', cursor: 'pointer' }} onClick={() => go(i)}>{s}</button> : s}
          </li>
        ))}
      </ol>
      <h2 id="wiz-h" tabIndex={-1}>{['How will you play?', 'Tell us about you', 'Your cricket', 'Upload your documents', 'Check and submit'][step]}</h2>

      <div className="pt-wiz__body">
        {step === 0 && (
          <>
            <div className="pt-paths" role="radiogroup" aria-label="Player pathway">
              <button type="button" role="radio" aria-checked={pathway === 'influencer'} className="pt-path" onClick={() => { setPathway('influencer'); setErrors({}); }}>
                <i className="bi bi-camera-video" aria-hidden="true" /><b>Influencer player</b><span>You have a YouTube or Instagram audience. You will share proof of your following.</span>
              </button>
              <button type="button" role="radio" aria-checked={pathway === 'civilian'} className="pt-path" onClick={() => { setPathway('civilian'); setErrors({}); }}>
                <i className="bi bi-trophy" aria-hidden="true" /><b>Civilian emerging player</b><span>You play cricket and want a place in a franchise. You will go through a trial.</span>
              </button>
            </div>
            {bad('pathway') && <p className="pt-error" role="alert">{bad('pathway')}</p>}
          </>
        )}

        {step === 1 && (
          <>
            <Field label="Full name" error={bad('fullName')}>{(a) => <input className="pt-input" id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} autoComplete="name" maxLength={80} value={p.fullName ?? ''} onChange={(e) => set('fullName', e.target.value)} />}</Field>
            <div className="pt-grid2">
              <Field label="Date of birth" error={bad('dob')}>{(a) => <input className="pt-input" id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} type="date" max={today} autoComplete="bday" value={p.dob ?? ''} onChange={(e) => set('dob', e.target.value)} />}</Field>
              <Field label="Mobile number" error={bad('phone')}>{(a) => <input className="pt-input" id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" value={p.phone ?? ''} onChange={(e) => set('phone', e.target.value)} />}</Field>
            </div>
            <Field label="Email" error={bad('email')}>{(a) => <input className="pt-input" id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} type="email" autoComplete="email" value={p.email ?? ''} onChange={(e) => set('email', e.target.value)} />}</Field>
            <div className="pt-grid2">
              <Field label="State" error={bad('state')}>{(a) => (
                <select className="pt-select" id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} value={p.state ?? ''} onChange={(e) => set('state', e.target.value)}>
                  <option value="" disabled>Choose a state</option>{STATES.map((s) => <option key={s}>{s}</option>)}
                </select>)}
              </Field>
              <Field label="District" error={bad('district')}>{(a) => <input className="pt-input" id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} autoComplete="address-level2" maxLength={60} value={p.district ?? ''} onChange={(e) => set('district', e.target.value)} />}</Field>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="pt-grid2">
              <Field label="Main role" error={bad('playingRole')}>{(a) => (
                <select className="pt-select" id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} value={p.playingRole ?? ''} onChange={(e) => set('playingRole', e.target.value)}>
                  <option value="" disabled>Choose a role</option>{PLAYING_ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>)}
              </Field>
              <div className={`pt-field ${bad('battingStyle') ? 'is-invalid' : ''}`}>
                <span className="pt-label" id="bat">Batting hand</span>
                <Segmented label="Batting hand" value={p.battingStyle} onChange={(v) => set('battingStyle', v)} options={[{ value: 'right-hand', label: 'Right' }, { value: 'left-hand', label: 'Left' }]} />
                {bad('battingStyle') && <p className="pt-error" role="alert">{bad('battingStyle')}</p>}
              </div>
            </div>
            <Field label="Bowling style" optional hint="For example: right-arm off spin, left-arm fast">{(a) => <input className="pt-input" id={a.id} aria-describedby={a.describedBy} maxLength={60} value={p.bowlingStyle ?? ''} onChange={(e) => set('bowlingStyle', e.target.value)} />}</Field>
            {pathway === 'influencer' ? (
              <>
                <div className={`pt-field ${bad('platform') ? 'is-invalid' : ''}`}>
                  <span className="pt-label">Main platform</span>
                  <Segmented label="Main platform" value={p.platform} onChange={(v) => set('platform', v)} options={[{ value: 'youtube', label: 'YouTube' }, { value: 'instagram', label: 'Instagram' }]} />
                  {bad('platform') && <p className="pt-error" role="alert">{bad('platform')}</p>}
                </div>
                <div className="pt-grid2">
                  <Field label="Profile link" error={bad('profileUrl')}>{(a) => <input className="pt-input" id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} type="url" inputMode="url" placeholder="https://youtube.com/@yourname" value={p.profileUrl ?? ''} onChange={(e) => set('profileUrl', e.target.value)} />}</Field>
                  <Field label="Followers or subscribers" error={bad('followers')}>{(a) => <input className="pt-input" id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} type="number" inputMode="numeric" min={0} value={p.followers ?? ''} onChange={(e) => set('followers', e.target.value)} />}</Field>
                </div>
              </>
            ) : (
              <div className="pt-sec" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div><p className="pt-label">Cricket videos <span className="pt-optional">(optional, up to 3)</span></p><p className="pt-hint">Links to clips of you batting or bowling help the trial panel.</p></div>
                {(p.videoLinks?.length ? p.videoLinks : ['']).map((v: string, i: number) => (
                  <Field key={i} label={`Video link ${i + 1}`} error={bad(`videoLinks.${i}`)}>
                    {(a) => (
                      <div style={{ display: 'flex', gap: 8 }}>
                        <input className="pt-input" id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} type="url" placeholder="https://" value={v} onChange={(e) => { const l = [...(p.videoLinks?.length ? p.videoLinks : [''])]; l[i] = e.target.value; set('videoLinks', l); }} />
                        {(p.videoLinks?.length ?? 0) > 1 && <Button variant="quiet" type="button" onClick={() => set('videoLinks', p.videoLinks.filter((_: string, j: number) => j !== i))} aria-label={`Remove video link ${i + 1}`}>Remove</Button>}
                      </div>
                    )}
                  </Field>
                ))}
                {(p.videoLinks?.length ?? 1) < 3 && <div><Button variant="ghost" size="sm" type="button" onClick={() => set('videoLinks', [...(p.videoLinks?.length ? p.videoLinks : ['']), ''])}>Add another link</Button></div>}
              </div>
            )}
            <Field label="Cricket experience" optional hint={`${(p.experience ?? '').length}/1000. Teams you played for, tournaments, years of play.`}>{(a) => <textarea className="pt-textarea" id={a.id} aria-describedby={a.describedBy} maxLength={1000} value={p.experience ?? ''} onChange={(e) => set('experience', e.target.value)} />}</Field>
          </>
        )}

        {step === 3 && pathway && (
          <>
            <DocSlot kind={requiredDoc(pathway)} docs={docs} onChange={(d) => { setDocs(d); setErrors({}); }} />
            {bad('docs') && <p className="pt-error" role="alert"><i className="bi bi-exclamation-circle" aria-hidden="true" /> {bad('docs')}</p>}
            <DocSlot kind="photo" optional docs={docs} onChange={setDocs} />
          </>
        )}

        {step === 4 && pathway && (
          <div className="pt-review">
            {[
              { title: 'About you', to: 1, rows: [['Name', p.fullName], ['Date of birth', p.dob], ['Mobile', p.phone], ['Email', p.email], ['Location', [p.district, p.state].filter(Boolean).join(', ')]] },
              {
                title: 'Your cricket', to: 2, rows: [
                  ['Role', PLAYING_ROLES.find((r) => r.value === p.playingRole)?.label], ['Batting', p.battingStyle?.replace('-', ' ')], ['Bowling', p.bowlingStyle],
                  ...(pathway === 'influencer' ? [['Platform', PLATFORM_LABEL[p.platform] ?? p.platform], ['Profile', p.profileUrl], ['Followers', p.followers !== undefined && p.followers !== '' ? Number(p.followers).toLocaleString('en-IN') : '']] : [['Videos', (p.videoLinks ?? []).filter(Boolean).join(', ')]]),
                  ['Experience', p.experience],
                ],
              },
              { title: 'Documents', to: 3, rows: docs.map((d) => [DOC_KINDS[d.kind]?.label ?? d.kind, d.filename]) },
            ].map((s) => (
              <div key={s.title}>
                <header><h3>{s.title}</h3><Button variant="quiet" size="sm" type="button" onClick={() => go(s.to)}>Edit</Button></header>
                <dl className="pt-dl">{s.rows.filter((r) => r[1]).map((r) => <Fragment key={String(r[0])}><dt>{r[0]}</dt><dd style={{ textTransform: ['Batting'].includes(String(r[0])) ? 'capitalize' : undefined }}>{String(r[1])}</dd></Fragment>)}</dl>
              </div>
            ))}
            <div className={`pt-field ${bad('consent') ? 'is-invalid' : ''}`}>
              <label className="pt-check"><input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); setErrors({}); }} /><span>I confirm these details are true. I agree to the <a href="/terms-and-conditions" target="_blank" rel="noreferrer">Terms</a> and the <a href="/privacy-policy" target="_blank" rel="noreferrer">Privacy Policy</a>, and I consent to ICL T10 storing my documents to verify my application.</span></label>
              {bad('consent') && <p className="pt-error" role="alert">{bad('consent')}</p>}
            </div>
            {submitErr && <p className="pt-error" role="alert"><i className="bi bi-exclamation-circle" aria-hidden="true" /> {submitErr}</p>}
          </div>
        )}
      </div>

      <div className="pt-wiz__nav">
        {step > 0 && <Button variant="ghost" type="button" onClick={() => go(step - 1)} disabled={saving}>Back</Button>}
        <span className="sp" />
        {saved && step > 0 && <span className="pt-saved" role="status"><i className="bi bi-check2-circle" aria-hidden="true" /> Draft saved</span>}
        {step === 4 ? <Button loading={saving} onClick={submit}>Submit application</Button> : <Button loading={saving} onClick={next}>{step === 3 ? 'Review' : 'Continue'}</Button>}
      </div>
    </section>
  );
}
