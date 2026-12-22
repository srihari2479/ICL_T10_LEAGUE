import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api } from '../../api';
import { useAuth } from '../../auth';
import { useDocTitle } from '../../ui';
import { PortalTop } from './PlayerHome';

const COPY: Record<string, { title: string; text: string; to: string; cta: string }> = {
  sponsor: { title: 'Brand dashboard', text: 'Campaign briefs, proposals and reports are coming. Until then, tell our partnerships team what you have in mind.', to: '/partnerships', cta: 'See partnership options' },
  fan: { title: 'Fan area', text: 'Favourite teams, fixtures and tickets are coming before the season starts.', to: '/', cta: 'Back to the season page' },
  franchise: { title: 'Franchise dashboard', text: 'Your roster, sponsor pipeline and revenue statements will live here. The franchise team will contact you when it is ready.', to: '/franchise', cta: 'Franchise overview' },
};

export default function OtherHome() {
  const { state } = useAuth();
  const role = state.status === 'authed' ? state.user.role : 'fan';
  const c = COPY[role] ?? COPY.fan;
  useDocTitle(c.title);
  const [ident, setIdent] = useState('');
  useEffect(() => { api<{ identifier?: string }>('/me').then((m) => setIdent(m.identifier ?? '')).catch(() => {}); }, []);
  return (
    <>
      <PortalTop who={ident} />
      <main className="pt-main" id="main">
        <h1 className="pt-h1">{c.title}</h1>
        <div className="pt-card" style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start' }}>
          <p className="pt-lede" style={{ marginTop: 0 }}>{c.text}</p>
          <Link className="pt-btn pt-btn--primary" to={c.to}>{c.cta}</Link>
        </div>
      </main>
    </>
  );
}
