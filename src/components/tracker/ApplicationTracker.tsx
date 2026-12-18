import React, { useCallback, useEffect, useState } from 'react';
import { PageHero } from '../ui/Section';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { useFranchises } from '../../hooks/useLeagueData';
import { OtpSignIn } from '../auth/OtpSignIn';
import { registrationsApi, toUserMessage } from '../../api';
import type { RegistrationDto } from '../../api';
import { Search, CheckCircle2, Clock, AlertCircle, Printer, ChevronRight, LogOut } from 'lucide-react';

const STAGES = ['Submitted', 'Under Review', 'Approved', 'Trial / Scouting', 'Squad Shortlist'];

const label = (v: string) => v.replace(/_/g, ' ');

/** Maps backend status axes (application + sporting) onto the 5-stage pipeline. */
function stageIndex(r: RegistrationDto): number {
  const { application, sporting } = r.status;
  if (['shortlisted', 'drafted', 'active', 'reserve'].includes(sporting)) return 4;
  if (['trial_invited', 'trial_attended'].includes(sporting)) return 3;
  if (['approved', 'verified'].includes(application)) return 2;
  if (application === 'submitted') return 0;
  return 1;
}
const isRejected = (r: RegistrationDto) => ['rejected', 'withdrawn'].includes(r.status.application);

export const ApplicationTracker: React.FC = () => {
  const { prefilledTrackerId, setPrefilledTrackerId, setCurrentPage } = useApp();
  const { user, logout } = useAuth();
  const { franchises } = useFranchises();
  const [items, setItems] = useState<RegistrationDto[] | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await registrationsApi.mine();
      setItems(Array.isArray(res) ? res : res.items);
    } catch (e) {
      setError(toUserMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) void load();
    else setItems(null);
  }, [user, load]);

  useEffect(() => {
    if (prefilledTrackerId) setPrefilledTrackerId(null);
  }, [prefilledTrackerId, setPrefilledTrackerId]);

  return (
    <div className="w-full pt-0 pb-8 sm:pb-12 px-2.5 xs:px-4 sm:px-8 max-w-4xl mx-auto space-y-6 sm:space-y-8 pb-8 sm:pb-12">
      <PageHero title="APPLICATION TRACKER" description="Sign in with your mobile number to see where your registration stands." watermark="TRACK" />
      <div className="h-6 sm:h-10" />
      <div className="glass-card p-4 xs:p-6 sm:p-8 space-y-4 border-2 border-accent/25 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 xs:w-12 xs:h-12 bg-accent/20 text-accent-ink flex items-center justify-center border border-accent/40 flex-shrink-0">
            <Search className="w-5 h-5 xs:w-6 xs:h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-bebas text-3xl sm:text-4xl lg:text-5xl leading-[1.05] tracking-wide text-[var(--kreeda-text-primary)]">APPLICATION STATUS TRACKER</h2>
            <p className="text-[11px] xs:text-xs sm:text-sm text-[var(--kreeda-text-secondary)]">
              Sign in with the mobile number you registered with to see your applications. Your details are shown only to you.
            </p>
          </div>
          {user && (
            <button onClick={() => void logout()} className="flex items-center gap-1.5 text-xs font-bold text-[var(--kreeda-text-secondary)] hover:text-accent-ink transition">
              <LogOut className="w-4 h-4" /><span className="hidden xs:inline">Sign out</span>
            </button>
          )}
        </div>
        {!user && <OtpSignIn accountType="player" />}
      </div>

      {user && loading && <div className="glass-card p-8 text-center text-sm text-[var(--kreeda-text-secondary)]">Loading your applications…</div>}

      {error && (
        <div role="alert" className="glass-card p-6 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-danger mx-auto" />
          <p className="text-sm text-danger font-semibold">{error}</p>
          <button onClick={() => void load()} className="px-5 py-2 bg-accent text-[#070B14] font-bebas uppercase tracking-wider font-black">Retry</button>
        </div>
      )}

      {user && items && items.length === 0 && !loading && (
        <div className="glass-card p-10 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-accent-ink mx-auto" />
          <div className="font-bebas text-xl sm:text-2xl text-[var(--kreeda-text-primary)]">NO APPLICATIONS FOUND FOR THIS NUMBER</div>
          <button onClick={() => setCurrentPage('register-player')} className="py-3 px-6 bg-accent text-[#070B14] font-bebas text-base uppercase tracking-wider font-black inline-flex items-center gap-2 btn-tactile">
            <span>Register as New Player</span><ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {items?.map((r) => {
        const idx = stageIndex(r);
        const rejected = isRejected(r);
        const team = franchises.find((f) => f.apiId === r.allocation?.franchiseId);
        return (
          <div key={r._id} className="glass-card p-4 xs:p-6 sm:p-8 space-y-5 border-2 border-accent/40 shadow-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-black/10 dark:border-white/10">
              <div className="flex items-center gap-3 min-w-0">
                {team?.crestImage && <img src={team.crestImage} alt="" className="w-14 h-14 object-cover border-2 border-black/10 dark:border-white/10 flex-shrink-0" />}
                <div className="min-w-0">
                  <div className="font-bebas text-lg sm:text-xl text-accent-ink tracking-wider break-all">{r._id}</div>
                  <h3 className="text-lg sm:text-2xl font-bold text-[var(--kreeda-text-primary)] truncate">{r.profile.fullName}</h3>
                </div>
              </div>
              <div className="text-xs sm:text-right">
                <span className="text-[var(--kreeda-text-muted)] font-medium">Submitted: </span>
                <span className="text-[var(--kreeda-text-primary)] font-bold">
                  {r.submittedAt ? new Date(r.submittedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                </span>
              </div>
            </div>

            {rejected ? (
              <div className="p-4 bg-danger/10 border border-danger/30 text-sm text-danger font-bold uppercase">Application {label(r.status.application)}</div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 sm:gap-2 text-center">
                {STAGES.map((st, i) => {
                  const passed = i <= idx;
                  const current = i === idx;
                  return (
                    <div key={st} className={`p-2.5 sm:p-3 border text-xs flex flex-col items-center gap-1.5 transition ${i === 4 ? 'col-span-2 sm:col-span-1' : ''} ${current ? 'bg-accent/20 border-accent text-accent-ink font-bold' : passed ? 'bg-success/10 border-success/30 text-success' : 'bg-white/[0.02] border-white/5 text-slate-500'}`}>
                      {passed ? <CheckCircle2 className="w-4 h-4 text-success" /> : <Clock className="w-4 h-4 text-slate-500" />}
                      <span className="text-[10px] sm:text-[11px] leading-tight font-semibold">{st}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 p-4 bg-[var(--kreeda-surface)] border border-black/10 dark:border-white/10 text-sm">
              <Info k="Application" v={label(r.status.application)} />
              <Info k="Payment" v={label(r.status.payment)} accent />
              <Info k="Kit" v={label(r.status.kit)} />
              <Info k="Sporting status" v={label(r.status.sporting)} />
              <Info k="Assigned franchise" v={team?.name ?? (r.allocation?.status === 'allocation_pending' || !r.allocation?.franchiseId ? 'Allocation pending' : 'Assigned')} accent />
              {r.player && <Info k="Primary skill" v={label(r.player.playingRole)} />}
            </div>

            <button onClick={() => window.print()} className="w-full py-2.5 px-4 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-[var(--kreeda-text-primary)] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition btn-tactile">
              <Printer className="w-4 h-4 text-accent-ink" /><span>Print Application Slip</span>
            </button>
          </div>
        );
      })}
    </div>
  );
};

const Info: React.FC<{ k: string; v: string; accent?: boolean }> = ({ k, v, accent }) => (
  <div>
    <span className="text-xs text-[var(--kreeda-text-muted)] block font-medium">{k}</span>
    <span className={`font-bold text-base capitalize ${accent ? 'text-accent-ink' : 'text-[var(--kreeda-text-primary)]'}`}>{v}</span>
  </div>
);
