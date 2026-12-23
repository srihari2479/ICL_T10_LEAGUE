import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ButtonHTMLAttributes, type ClipboardEvent, type KeyboardEvent, type ReactNode } from 'react';

/* ---------- formatting ---------- */
export function timeAgo(iso?: string | Date): string {
  if (!iso) return '';
  const d = new Date(iso).getTime();
  const s = Math.round((d - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  const steps: [number, Intl.RelativeTimeFormatUnit][] = [[60, 'second'], [3600, 'minute'], [86400, 'hour'], [604800, 'day']];
  const abs = Math.abs(s);
  if (abs < 45) return 'just now';
  for (let i = 1; i < steps.length; i++) if (abs < steps[i][0]) return rtf.format(Math.round(s / steps[i - 1][0]), steps[i - 1][1]);
  return fmtDate(iso);
}
export const fmtDate = (iso?: string | Date) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
export const fmtDateTime = (iso?: string | Date) =>
  iso ? new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';
export const titleCase = (s: string) => s.replace(/[_-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

/* ---------- button ---------- */
interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'primary' | 'ghost' | 'danger' | 'quiet'; loading?: boolean; size?: 'md' | 'sm' }
export function Button({ variant = 'primary', loading, size = 'md', children, disabled, className = '', ...p }: BtnProps) {
  return (
    <button {...p} disabled={disabled || loading} aria-busy={loading || undefined} className={`pt-btn pt-btn--${variant} pt-btn--${size} ${className}`}>
      {loading && <span className="pt-spinner" aria-hidden="true" />}
      <span>{children}</span>
    </button>
  );
}

/* ---------- fields ---------- */
interface FieldProps { label: string; error?: string; hint?: string; optional?: boolean; children: (a: { id: string; describedBy?: string; invalid: boolean }) => ReactNode; className?: string }
export function Field({ label, error, hint, optional, children, className = '' }: FieldProps) {
  const id = useId();
  const describedBy = error ? `${id}-e` : hint ? `${id}-h` : undefined;
  return (
    <div className={`pt-field ${error ? 'is-invalid' : ''} ${className}`}>
      <label htmlFor={id} className="pt-label">{label}{optional && <span className="pt-optional"> (optional)</span>}</label>
      {children({ id, describedBy, invalid: !!error })}
      {error ? <p className="pt-error" id={`${id}-e`} role="alert"><i className="bi bi-exclamation-circle" aria-hidden="true" /> {error}</p> : hint ? <p className="pt-hint" id={`${id}-h`}>{hint}</p> : null}
    </div>
  );
}

export function Segmented<T extends string>({ value, onChange, options, label }: { value?: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string }) {
  return (
    <div className="pt-seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className={value === o.value ? 'is-on' : ''} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}

/* ---------- OTP input: six boxes, paste, backspace, auto submit ---------- */
export function OtpInput({ value, onChange, onComplete, disabled, invalid }: { value: string; onChange: (v: string) => void; onComplete?: (v: string) => void; disabled?: boolean; invalid?: boolean }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const set = (next: string) => {
    const v = next.replace(/\D/g, '').slice(0, 6);
    onChange(v);
    if (v.length === 6) onComplete?.(v);
  };
  const onKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !value[i] && i > 0) { refs.current[i - 1]?.focus(); onChange(value.slice(0, i - 1)); e.preventDefault(); }
    if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus();
    if (e.key === 'ArrowRight' && i < 5) refs.current[i + 1]?.focus();
  };
  const onPaste = (e: ClipboardEvent) => { e.preventDefault(); set(e.clipboardData.getData('text')); refs.current[Math.min(5, e.clipboardData.getData('text').replace(/\D/g, '').length)]?.focus(); };
  return (
    <div className={`pt-otp ${invalid ? 'is-invalid' : ''}`} role="group" aria-label="6-digit code">
      {Array.from({ length: 6 }, (_, i) => (
        <input
          key={i} ref={(el) => { refs.current[i] = el; }} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} maxLength={1}
          aria-label={`Digit ${i + 1}`} value={value[i] ?? ''} disabled={disabled} aria-invalid={invalid}
          onChange={(e) => { const d = e.target.value.replace(/\D/g, ''); if (!d) { onChange(value.slice(0, i)); return; } set(value.slice(0, i) + d + value.slice(i + 1)); refs.current[Math.min(5, i + d.length)]?.focus(); }}
          onKeyDown={(e) => onKey(i, e)} onPaste={onPaste} onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  );
}

/* ---------- status chip ---------- */
const TONES: Record<string, string> = {
  NEW: 'info', CONTACTED: 'warn', QUALIFIED: 'ok', CLOSED: 'mute',
  QUALIFYING: 'info', PROPOSAL: 'info', AWAITING_APPROVAL: 'warn', CONTRACT: 'warn', INVOICED: 'warn', LOST: 'bad',
  ONBOARDING: 'info', PENDING_APPROVAL: 'warn', ACTIVE: 'ok', PENDING: 'warn', APPROVED: 'ok', CANCELLED: 'mute',
  DRAFT: 'mute', SUBMITTED: 'info', DOCUMENT_QUERY: 'warn', REJECTED: 'bad', VERIFIED: 'ok', TRIAL_INVITED: 'info', SHORTLISTED: 'ok', NOT_SELECTED: 'mute', ELIGIBLE: 'ok',
  active: 'ok', disabled: 'mute',
};
export const STATUS_LABEL: Record<string, string> = {
  NEW: 'New', CONTACTED: 'Contacted', QUALIFIED: 'Qualified', CLOSED: 'Closed',
  QUALIFYING: 'Qualifying', PROPOSAL: 'Proposal', AWAITING_APPROVAL: 'Awaiting approval', CONTRACT: 'Contract', INVOICED: 'Invoiced', LOST: 'Lost',
  ONBOARDING: 'Onboarding', PENDING_APPROVAL: 'Awaiting approval', ACTIVE: 'Active', PENDING: 'Pending', APPROVED: 'Approved', CANCELLED: 'Cancelled',
  DRAFT: 'Draft', SUBMITTED: 'Submitted', DOCUMENT_QUERY: 'Needs documents', REJECTED: 'Rejected', VERIFIED: 'Verified',
  TRIAL_INVITED: 'Trial invited', SHORTLISTED: 'Shortlisted', NOT_SELECTED: 'Not selected', ELIGIBLE: 'Eligible', active: 'Active', disabled: 'Disabled',
};
export function Chip({ status }: { status: string }) {
  return <span className={`pt-chip pt-chip--${TONES[status] ?? 'mute'}`}>{STATUS_LABEL[status] ?? titleCase(status)}</span>;
}

/* ---------- toasts ---------- */
interface Toast { id: number; kind: 'ok' | 'bad'; text: string }
const ToastCtx = createContext<(text: string, kind?: 'ok' | 'bad') => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const push = useCallback((text: string, kind: 'ok' | 'bad' = 'ok') => {
    const id = Date.now() + Math.random();
    setItems((l) => [...l, { id, kind, text }]);
    setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), kind === 'bad' ? 6000 : 3500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pt-toasts" aria-live="polite" role="status">
        {items.map((t) => (
          <div key={t.id} className={`pt-toast pt-toast--${t.kind}`}>
            <i className={`bi ${t.kind === 'ok' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'}`} aria-hidden="true" />
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- drawer and dialog ---------- */
function useEscape(onClose: () => void) {
  useEffect(() => {
    const h = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [onClose]);
}
function useFocusTrap(open: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const node = ref.current!;
    const first = node.querySelector<HTMLElement>('[data-autofocus], button, [href], input, select, textarea');
    (first ?? node).focus();
    const trap = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const f = [...node.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')];
      if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    node.addEventListener('keydown', trap);
    document.body.classList.add('pt-lock');
    return () => { node.removeEventListener('keydown', trap); document.body.classList.remove('pt-lock'); prev?.focus?.(); };
  }, [open]);
  return ref;
}

export function Drawer({ open, onClose, title, subtitle, children, footer }: { open: boolean; onClose: () => void; title: string; subtitle?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  const ref = useFocusTrap(open);
  useEscape(open ? onClose : () => {});
  const tid = useId();
  if (!open) return null;
  return (
    <div className="pt-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <aside className="pt-drawer" role="dialog" aria-modal="true" aria-labelledby={tid} ref={ref} tabIndex={-1}>
        <header className="pt-drawer__head">
          <div><h2 id={tid}>{title}</h2>{subtitle && <div className="pt-drawer__sub">{subtitle}</div>}</div>
          <button type="button" className="pt-iconbtn" onClick={onClose} aria-label="Close panel"><i className="bi bi-x-lg" aria-hidden="true" /></button>
        </header>
        <div className="pt-drawer__body">{children}</div>
        {footer && <footer className="pt-drawer__foot">{footer}</footer>}
      </aside>
    </div>
  );
}

export function Dialog({ open, onClose, title, children, actions }: { open: boolean; onClose: () => void; title: string; children: ReactNode; actions: ReactNode }) {
  const ref = useFocusTrap(open);
  useEscape(open ? onClose : () => {});
  const tid = useId();
  if (!open) return null;
  return (
    <div className="pt-overlay pt-overlay--center" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="pt-dialog" role="dialog" aria-modal="true" aria-labelledby={tid} ref={ref} tabIndex={-1}>
        <h2 id={tid}>{title}</h2>
        <div className="pt-dialog__body">{children}</div>
        <div className="pt-dialog__actions">{actions}</div>
      </div>
    </div>
  );
}

/* ---------- small pieces ---------- */
export function Empty({ icon = 'bi-inbox', title, text, action }: { icon?: string; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="pt-empty"><i className={`bi ${icon}`} aria-hidden="true" /><h3>{title}</h3>{text && <p>{text}</p>}{action}</div>
  );
}
export function SkeletonRows({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="pt-skel" aria-hidden="true">
      {Array.from({ length: rows }, (_, r) => <div key={r} className="pt-skel__row">{Array.from({ length: cols }, (_, c) => <span key={c} style={{ width: `${60 + ((r * 7 + c * 13) % 35)}%` }} />)}</div>)}
    </div>
  );
}
export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <Empty icon="bi-wifi-off" title="Could not load this" text={message} action={<Button variant="ghost" onClick={onRetry}>Try again</Button>} />;
}
export function Pager({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize) return <p className="pt-pager__count">{total} {total === 1 ? 'result' : 'results'}</p>;
  return (
    <div className="pt-pager">
      <span className="pt-pager__count">{(page - 1) * pageSize + 1}-{Math.min(total, page * pageSize)} of {total}</span>
      <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</Button>
      <Button variant="ghost" size="sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</Button>
    </div>
  );
}
export function useDocTitle(t: string) {
  useEffect(() => { const prev = document.title; document.title = `${t} | ICL T10`; return () => { document.title = prev; }; }, [t]);
}
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [state, set] = useState<{ loading: boolean; data?: T; error?: string }>({ loading: true });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    set((s) => ({ ...s, loading: true, error: undefined }));
    fn().then((data) => live && set({ loading: false, data }), (e) => live && set({ loading: false, error: e?.message ?? 'Something went wrong' }));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return useMemo(() => ({ ...state, reload: () => setTick((t) => t + 1) }), [state]);
}
export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <Button variant="ghost" size="sm" type="button" onClick={async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1800); } catch { /* blocked */ } }}>
      {done ? 'Copied' : label}
    </Button>
  );
}
