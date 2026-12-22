import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api, ApiError, type Session } from '../api';
import { homeFor, useAuth } from '../auth';
import { Button, Field, OtpInput, useDocTitle } from '../ui';
import LoginShell from './LoginShell';

type Joining = 'player' | 'sponsor' | 'fan';
const ROLES: { id: Joining; icon: string; name: string; text: string }[] = [
  { id: 'player', icon: 'bi-person-arms-up', name: 'Player', text: 'Register to play in Season 1' },
  { id: 'sponsor', icon: 'bi-megaphone', name: 'Brand', text: 'Sponsor a team or the league' },
  { id: 'fan', icon: 'bi-ticket-perforated', name: 'Fan', text: 'Follow teams and scores' },
];

/** Returns the identifier in the form the server stores, or null if it is neither an email nor an Indian mobile number. */
export function normalizeIdentifier(raw: string): string | null {
  const v = raw.trim().toLowerCase();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return v;
  const digits = v.replace(/[\s\-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, '');
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export default function Login() {
  useDocTitle('Sign in');
  const nav = useNavigate();
  const [params] = useSearchParams();
  const { state, signIn } = useAuth();
  const asParam = params.get('as');
  const [role, setRole] = useState<Joining>(ROLES.some((r) => r.id === asParam) ? (asParam as Joining) : 'player');
  const [step, setStep] = useState<'who' | 'code'>('who');
  const [raw, setRaw] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [codeError, setCodeError] = useState('');
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const idRef = useRef<HTMLInputElement>(null);

  useEffect(() => { if (state.status === 'authed') nav(homeFor(state.user.role), { replace: true }); }, [state, nav]);
  useEffect(() => { if (cooldown <= 0) return; const t = setTimeout(() => setCooldown((c) => c - 1), 1000); return () => clearTimeout(t); }, [cooldown]);
  useEffect(() => { if (step === 'who') idRef.current?.focus(); }, [step]);

  async function sendCode(id: string) {
    setBusy(true); setError('');
    try {
      await api('/auth/otp/request', { body: { identifier: id, role }, auth: false });
      setIdentifier(id); setCode(''); setCodeError(''); setStep('code'); setCooldown(30);
    } catch (e) {
      const err = e as ApiError;
      setError(err.status === 429 ? (/wait/i.test(err.message) ? 'A code was just sent. You can ask for a new one in about 30 seconds.' : 'Too many attempts for this account. Try again in 15 minutes.') : err.message);
    } finally { setBusy(false); }
  }

  function onSubmitWho(e: FormEvent) {
    e.preventDefault();
    const id = normalizeIdentifier(raw);
    if (!id) { setError('Enter a valid email address or 10-digit mobile number.'); return; }
    sendCode(id);
  }

  async function verify(c: string) {
    if (busy) return;
    setBusy(true); setCodeError('');
    try {
      const s = await api<Session>('/auth/otp/verify', { body: { identifier, code: c }, auth: false });
      signIn(s);
      const next = params.get('next');
      nav(next && next.startsWith('/') && !next.startsWith('//') ? next : homeFor(s.user.role), { replace: true });
    } catch (e) {
      const err = e as ApiError;
      setCodeError(err.status === 429 ? 'Too many wrong codes. This account is locked for 15 minutes.' : err.code === 'INVALID_OTP' ? 'That code is not right or has expired. Check it, or send a new code.' : err.message);
      setCode('');
    } finally { setBusy(false); }
  }

  return (
    <LoginShell headline="Step up to the crease." blurb="One sign-in for players, brands and fans of the Telugu influencer cricket championship.">
      {step === 'who' ? (
        <form onSubmit={onSubmitWho} noValidate className="pt-login__box" style={{ gap: 22 }}>
          <div><h2>Sign in or create your account</h2><p className="sub">We will send a one-time code. No password to remember.</p></div>
          <div>
            <p className="pt-label" id="joinas" style={{ marginBottom: 8 }}>I am joining as</p>
            <div className="pt-roles" role="radiogroup" aria-labelledby="joinas">
              {ROLES.map((r) => (
                <button key={r.id} type="button" role="radio" aria-checked={role === r.id} className="pt-role" onClick={() => setRole(r.id)}>
                  <i className={`bi ${r.icon}`} aria-hidden="true" /><b>{r.name}</b><span>{r.text}</span>
                </button>
              ))}
            </div>
            <p className="pt-hint" style={{ marginTop: 8 }}>Already have an account? You will be signed in to it, whichever you pick.</p>
          </div>
          <Field label="Email or mobile number" error={error}>
            {(a) => <input ref={idRef} className="pt-input" id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} value={raw} onChange={(e) => { setRaw(e.target.value); setError(''); }} autoComplete="username" inputMode="email" placeholder="you@example.com or 98765 43210" />}
          </Field>
          <Button type="submit" loading={busy}>Send code</Button>
          <div className="pt-login__foot"><span>ICL staff?</span><Link to="/admin/login">Open the admin console</Link></div>
        </form>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); if (code.length === 6) verify(code); }} className="pt-login__box" style={{ gap: 20 }}>
          <button type="button" className="pt-back" onClick={() => { setStep('who'); setError(''); }}><i className="bi bi-arrow-left" aria-hidden="true" /> Use a different email or number</button>
          <div><h2>Enter your 6-digit code</h2><p className="sub">Sent to <b style={{ color: 'var(--ink)' }}>{identifier}</b>. It stays valid for 5 minutes.</p></div>
          <div>
            <OtpInput value={code} onChange={(v) => { setCode(v); setCodeError(''); }} onComplete={verify} disabled={busy} invalid={!!codeError} />
            {codeError && <p className="pt-error" role="alert" style={{ marginTop: 10 }}><i className="bi bi-exclamation-circle" aria-hidden="true" /> {codeError}</p>}
          </div>
          <Button type="submit" loading={busy} disabled={code.length !== 6}>Verify and continue</Button>
          <p className="pt-resend">
            Did not get it?{' '}
            <button type="button" disabled={cooldown > 0 || busy} onClick={() => sendCode(identifier)}>{cooldown > 0 ? `Send a new code in ${cooldown}s` : 'Send a new code'}</button>
          </p>
          {error && <p className="pt-error" role="alert">{error}</p>}
          {import.meta.env.DEV && <p className="pt-devhint"><b>Local testing:</b> the code is printed in the backend terminal (look for <code>[OTP]</code>).</p>}
        </form>
      )}
    </LoginShell>
  );
}
