import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { api } from '../../api';
import { isAdminRole, useAuth } from '../../auth';
import { Button, ErrorState } from '../../ui';
import { AdminContext, can, roleLabel, type Me, type Stats } from './ctx';

export default function AdminLayout() {
  const { state, signOut } = useAuth();
  const loc = useLocation();
  const [me, setMe] = useState<Me | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [pendingApprovals, setPendingApprovals] = useState(0);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const authed = state.status === 'authed' && isAdminRole(state.user.role);

  const reloadStats = useCallback(() => {
    api<Stats>('/admin/stats').then(setStats).catch(() => {});
    api<{ total: number }>('/admin/approvals', { query: { status: 'PENDING', pageSize: 1 } }).then((r) => setPendingApprovals(r.total)).catch(() => {});
  }, []);
  const boot = useCallback(() => {
    setError('');
    api<Me>('/admin/me').then(setMe).catch((e) => setError(e.message));
    reloadStats();
  }, [reloadStats]);
  useEffect(() => { if (authed) boot(); }, [authed, boot]);
  useEffect(() => setOpen(false), [loc.pathname]);

  const value = useMemo(() => (me ? { me, stats, reloadStats } : null), [me, stats, reloadStats]);

  if (state.status === 'loading') return <div className="pt-boot"><span className="pt-spinner" aria-label="Loading" /></div>;
  if (state.status === 'anon') return <Navigate to="/admin/login" replace />;
  if (!isAdminRole(state.user.role)) return <Navigate to="/portal" replace />;
  if (error) return <div className="pt-center"><ErrorState message={error} onRetry={boot} /></div>;
  if (!me || !value) return <div className="pt-boot"><span className="pt-spinner" aria-label="Loading" /></div>;

  const newEnq = stats ? Object.values(stats.enquiries).reduce((n, s) => n + (s.NEW ?? 0), 0) : 0;
  const review = stats?.players?.SUBMITTED ?? 0;
  const items = [
    { to: '/admin', end: true, icon: 'bi-grid-1x2', label: 'Overview', show: true },
    { to: '/admin/enquiries', icon: 'bi-inbox', label: 'Enquiries', show: can.enquiries(me), count: newEnq },
    { to: '/admin/players', icon: 'bi-people', label: 'Players', show: can.players(me), count: review },
    { to: '/admin/franchises', icon: 'bi-flag', label: 'Franchises', show: can.franchises(me) },
    { to: '/admin/deals', icon: 'bi-briefcase', label: 'Sponsor deals', show: can.deals(me) },
    { to: '/admin/approvals', icon: 'bi-patch-check', label: 'Approvals', show: true, count: pendingApprovals },
    { to: '/admin/admins', icon: 'bi-shield-lock', label: 'Admin team', show: can.admins(me) },
    { to: '/admin/audit', icon: 'bi-journal-text', label: 'Audit log', show: can.admins(me) },
  ].filter((i) => i.show);

  return (
    <AdminContext.Provider value={value}>
      <div className="pt-admin">
        <a className="skip" href="#main">Skip to content</a>
        <div className={`pt-scrim ${open ? 'is-open' : ''}`} onClick={() => setOpen(false)} />
        <aside className={`pt-side ${open ? 'is-open' : ''}`} aria-label="Admin navigation">
          <Link to="/admin" className="pt-side__brand"><img src="/images/logo/icl-logo.webp" alt="" width="44" height="41" /><span><b>ICL T10</b><small>Admin console</small></span></Link>
          <nav className="pt-nav">
            {items.map((i) => (
              <NavLink key={i.to} to={i.to} end={i.end}>
                <i className={`bi ${i.icon}`} aria-hidden="true" />{i.label}{!!i.count && <span className="count" aria-label={`${i.count} waiting`}>{i.count}</span>}
              </NavLink>
            ))}
          </nav>
          <div className="pt-side__who">
            <b>{me.name}</b><span>{roleLabel(me)}</span>
            <Button variant="quiet" size="sm" onClick={signOut}><i className="bi bi-box-arrow-left" aria-hidden="true" /> Sign out</Button>
          </div>
        </aside>
        <div className="pt-adm-main">
          <div className="pt-adm-bar">
            <button type="button" className="pt-iconbtn" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}><i className="bi bi-list" aria-hidden="true" /></button>
            <b>ICL T10 Admin</b>
          </div>
          <main className="pt-adm-page" id="main"><Outlet /></main>
        </div>
      </div>
    </AdminContext.Provider>
  );
}
