import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { Empty, timeAgo, useDocTitle } from '../../ui';
import { can, roleLabel, useAdmin } from './ctx';
import { actionLabel } from './Audit';

const ENQ_LABEL: Record<string, string> = { franchise: 'Franchise enquiries', sponsor: 'Partnership enquiries', contact: 'Contact messages' };
const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };

export default function Overview() {
  useDocTitle('Overview');
  const { me, stats } = useAdmin();
  const [recent, setRecent] = useState<any[] | null>(null);
  useEffect(() => { if (can.admins(me)) api<{ items: any[] }>('/admin/audit', { query: { limit: 8 } }).then((r) => setRecent(r.items)).catch(() => setRecent([])); }, [me]);

  const enq = stats ? Object.entries(stats.enquiries) : [];
  const pl = stats?.players;
  const hasModules = enq.length > 0 || !!pl;

  return (
    <>
      <div><h1 className="pt-h1">{greet()}, {me.name.split(' ')[0]}</h1><p className="pt-lede">{roleLabel(me)}. Here is what needs you today.</p></div>
      {!stats ? null : !hasModules ? (
        <div className="pt-card"><Empty icon="bi-hourglass-split" title="Your tools are coming" text="Your admin type does not have a module in Phase 1. Auction, fixtures, media and finance arrive in the next phase." /></div>
      ) : (
        <div className="pt-stats">
          {enq.map(([t, s]) => (
            <Link key={t} to={`/admin/enquiries?type=${t}&status=NEW`} className={`pt-stat ${(s.NEW ?? 0) > 0 ? 'is-hot' : ''}`}>
              <b>{s.NEW ?? 0}</b><span>New {ENQ_LABEL[t].toLowerCase()}</span><small>{Object.values(s).reduce((a, b) => a + b, 0)} in total</small>
            </Link>
          ))}
          {pl && (
            <>
              <Link to="/admin/players?status=SUBMITTED" className={`pt-stat ${(pl.SUBMITTED ?? 0) > 0 ? 'is-hot' : ''}`}><b>{pl.SUBMITTED ?? 0}</b><span>Applications to review</span><small>Waiting for the player team</small></Link>
              <Link to="/admin/players?status=DOCUMENT_QUERY" className="pt-stat"><b>{pl.DOCUMENT_QUERY ?? 0}</b><span>Waiting on players</span><small>Asked to fix documents</small></Link>
              <Link to="/admin/players?status=TRIAL_INVITED" className="pt-stat"><b>{pl.TRIAL_INVITED ?? 0}</b><span>Trial invited</span><small>{pl.SHORTLISTED ?? 0} shortlisted</small></Link>
              <Link to="/admin/players?status=ELIGIBLE" className="pt-stat"><b>{pl.ELIGIBLE ?? 0}</b><span>In the player pool</span><small>Ready for the auction</small></Link>
            </>
          )}
        </div>
      )}
      {can.admins(me) && (
        <section className="pt-tablecard" aria-labelledby="rec-h">
          <div className="pt-toolbar"><h2 id="rec-h" style={{ fontSize: 16, fontWeight: 700 }}>Recent activity</h2><span style={{ flex: 1 }} /><Link to="/admin/audit" style={{ fontSize: 14 }}>Open the audit log</Link></div>
          {recent === null ? null : recent.length === 0 ? <Empty icon="bi-journal" title="Nothing yet" text="Actions by your team will show up here." /> : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {recent.map((r) => (
                <li key={r._id} style={{ display: 'flex', gap: 12, padding: '12px 18px', borderBottom: '1px solid #edf0f7', fontSize: 14, flexWrap: 'wrap' }}>
                  <b style={{ minWidth: 140 }}>{r.actorName ?? 'Unknown'}</b><span style={{ flex: 1 }}>{actionLabel(r.action)}</span><span className="pt-time">{timeAgo(r.at)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </>
  );
}
