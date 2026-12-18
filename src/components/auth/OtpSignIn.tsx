import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { authApi, toUserMessage } from '../../api';
import { useAuth } from '../../context/AuthContext';

interface Props {
  accountType?: 'player' | 'fan';
  name?: string;
  email?: string;
  /** Called once the OTP is verified and a session exists. */
  onSignedIn?: () => void;
}

const MOBILE_RE = /^[6-9]\d{9}$/;
const inputCls =
  'w-full min-w-0 flex-1 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-none bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-[var(--kreeda-text-primary)] placeholder-[var(--kreeda-text-muted)] text-sm sm:text-base focus:outline-none focus:border-accent';
const btnCls =
  'w-full xs:w-auto px-5 py-2.5 sm:py-3 rounded-none bg-accent text-[#070B14] font-bebas text-sm sm:text-base uppercase tracking-wider font-black transition btn-tactile whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed flex-shrink-0';

/** Real mobile-OTP sign-in (POST /auth/otp/request → /auth/otp/verify). The OTP is never pre-filled in production builds. */
export const OtpSignIn: React.FC<Props> = ({ accountType = 'fan', name, email, onSignedIn }) => {
  const { user } = useAuth();
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const notified = useRef(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  useEffect(() => {
    if (user && !notified.current) {
      notified.current = true;
      onSignedIn?.();
    }
  }, [user, onSignedIn]);

  if (user) {
    return (
      <div className="flex items-center gap-2 text-sm text-success font-bold">
        <CheckCircle2 className="w-4 h-4" />
        <span>Verified{user.mobile ? ` · ${user.mobile}` : ''}</span>
      </div>
    );
  }

  const send = async () => {
    setError('');
    if (!MOBILE_RE.test(mobile)) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    setBusy(true);
    try {
      const res = await authApi.requestOtp(`+91${mobile}`);
      setSent(true);
      setCooldown(30);
      // Convenience for local development only; the backend must not return devOtp in production.
      if (import.meta.env.DEV && res.devOtp) setOtp(res.devOtp);
    } catch (e) {
      setError(toUserMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const verify = async () => {
    setError('');
    if (!/^\d{6}$/.test(otp)) {
      setError('Enter the 6-digit OTP.');
      return;
    }
    setBusy(true);
    try {
      await authApi.verifyOtp({
        mobile: `+91${mobile}`,
        otp,
        accountType,
        ...(name ? { name } : {}),
        ...(email ? { email } : {}),
      });
    } catch (e) {
      setError(toUserMessage(e, 'OTP verification failed.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-bold text-[var(--kreeda-text-primary)] mb-2">Mobile Number (10 Digits) *</label>
        <div className="flex flex-col xs:flex-row gap-2.5">
          <div className="flex gap-2 flex-1 min-w-0">
            <div className="flex items-center px-3 xs:px-4 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm font-bold text-[var(--kreeda-text-secondary)] flex-shrink-0">+91</div>
            <input
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
              placeholder="98490 12345"
              className={inputCls}
            />
          </div>
          <button type="button" onClick={send} disabled={busy || cooldown > 0} className={btnCls}>
            {sent ? (cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend') : 'Send OTP'}
          </button>
        </div>
      </div>

      {sent && (
        <div className="space-y-3 p-4 bg-[var(--kreeda-surface-elevated)] border border-black/10 dark:border-white/10">
          <label className="text-xs xs:text-sm font-bold text-[var(--kreeda-text-primary)]">Enter 6-Digit OTP</label>
          <div className="flex flex-col xs:flex-row gap-2.5">
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="••••••"
              className={`${inputCls} text-center font-mono text-xl tracking-widest`}
            />
            <button type="button" onClick={verify} disabled={busy} className={btnCls}>
              Verify OTP
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
};
