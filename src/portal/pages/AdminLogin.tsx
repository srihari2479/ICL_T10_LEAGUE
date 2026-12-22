import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, ApiError, type Session } from '../api';
import { homeFor, useAuth } from '../auth';
import { Button, Field, OtpInput, useDocTitle } from '../ui';
import LoginShell from './LoginShell';

export default function AdminLogin() {
  useDocTitle('Admin sign in');
  const nav = useNavigate();
  const { state, signIn } = useAuth();
  const [step, setStep] = useState<'password' | 'mfa'>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [mfaToken, setMfaToken] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (state.status === 'authed') nav(homeFor(state.user.role), { replace: true }); }, [state, nav]);

  async function login(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) { setError('Enter your email and password.'); return; }
    setBusy(true); setError('');
    try {
      const r = await api<{ mfaToken: string }>('/admin/auth/login', { body: { email: email.trim(), password }, auth: false });
      setMfaToken(r.mfaToken); setStep('mfa'); setCode('');
    } catch (err) {
      const e2 = err as ApiError;
      setError(e2.status === 401 ? 'Email or password is incorrect.' : e2.status === 429 ? 'Too many attempts. Wait a minute and try again.' : e2.message);
    } finally { setBusy(false); }
  }

  async function verify(c: string) {
    if (busy) return;
    setBusy(true); setError('');
    try {
      const s = await api<Session>('/admin/auth/mfa', { body: { mfaToken, code: c }, auth: false });
      signIn(s);
      nav('/admin', { replace: true });
    } catch (err) {
      const e2 = err as ApiError;
      setError(e2.status === 401 ? 'That code is not right. Codes change every 30 seconds, so wait for a fresh one. If this keeps happening, go back and sign in again.' : e2.status === 429 ? 'Too many attempts. Wait a minute and try again.' : e2.message);
      setCode('');
    } finally { setBusy(false); }
  }

  return (
    <LoginShell headline="Control room." blurb="Staff sign-in for the ICL T10 admin console." facts={false}>
      {step === 'password' ? (
        <form onSubmit={login} noValidate className="pt-login__box" style={{ gap: 20 }}>
          <div><h2>Admin sign in</h2><p className="sub">Use your ICL staff email. You will confirm with your authenticator app next.</p></div>
          <Field label="Email">{(a) => <input className="pt-input" id={a.id} type="email" autoComplete="username" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} autoFocus />}</Field>
          <Field label="Password" error={error}>
            {(a) => (
              <div style={{ position: 'relative' }}>
                <input className="pt-input" id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} style={{ paddingRight: 70 }} />
                <button type="button" className="pt-btn pt-btn--quiet pt-btn--sm" style={{ position: 'absolute', right: 6, top: 5 }} onClick={() => setShow(!show)} aria-pressed={show}>{show ? 'Hide' : 'Show'}</button>
              </div>
            )}
          </Field>
          <Button type="submit" loading={busy}>Continue</Button>
          <div className="pt-login__foot"><span>Not staff?</span><Link to="/login">Player and brand sign-in</Link></div>
        </form>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); if (code.length === 6) verify(code); }} className="pt-login__box" style={{ gap: 20 }}>
          <button type="button" className="pt-back" onClick={() => { setStep('password'); setError(''); setPassword(''); }}><i className="bi bi-arrow-left" aria-hidden="true" /> Back</button>
          <div><h2>Confirm it is you</h2><p className="sub">Open your authenticator app and enter the 6-digit code for ICL T10.</p></div>
          <div>
            <OtpInput value={code} onChange={(v) => { setCode(v); setError(''); }} onComplete={verify} disabled={busy} invalid={!!error} />
            {error && <p className="pt-error" role="alert" style={{ marginTop: 10 }}><i className="bi bi-exclamation-circle" aria-hidden="true" /> {error}</p>}
          </div>
          <Button type="submit" loading={busy} disabled={code.length !== 6}>Sign in</Button>
        </form>
      )}
    </LoginShell>
  );
}
