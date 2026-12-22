import { Fragment, useState } from 'react';
import { api } from '../../api';
import { Button, Empty, ErrorState, fmtDateTime, SkeletonRows, timeAgo, titleCase, useAsync, useDocTitle } from '../../ui';
import { roleLabel } from './ctx';

const ACTIONS: Record<string, string> = {
  'admin.create': 'Created an admin account', 'admin.update': 'Changed an admin account', 'admin.login': 'Signed in to the console',
  'enquiry.update': 'Updated an enquiry', 'player.status': 'Changed a player status', 'player.document.view': 'Opened a player document',
};
export const actionLabel = (a: string) => ACTIONS[a] ?? titleCase(a.replace('.', ' '));

export default function Audit() {
  useDocTitle('Audit log');
  const [limit, setLimit] = useState(50);
  const [open, setOpen] = useState<string | null>(null);
  const { loading, data, error, reload } = useAsync(() => api<{ items: any[] }>('/admin/audit', { query: { limit } }), [limit]);

  return (
    <>
      <div><h1 className="pt-h1">Audit log</h1><p className="pt-lede">Every sensitive action, newest first. Entries cannot be edited or deleted.</p></div>
      <section className="pt-tablecard">
        {error ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? <SkeletonRows rows={8} cols={4} /> : !data?.items.length ? <Empty icon="bi-journal" title="No activity yet" text="Actions by admins will be recorded here." /> : (
          <div className="pt-tablewrap">
            <table className="pt-table">
              <thead><tr><th>When</th><th>Who</th><th>What</th><th>Details</th></tr></thead>
              <tbody>
                {data.items.map((r) => {
                  const isOpen = open === r._id;
                  return (
                    <Fragment key={r._id}>
                      <tr tabIndex={0} onClick={() => setOpen(isOpen ? null : r._id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(isOpen ? null : r._id); } }} aria-expanded={isOpen}>
                        <td className="pt-time" title={fmtDateTime(r.at)}>{timeAgo(r.at)}</td>
                        <td className="who"><b>{r.actorName ?? 'Unknown'}</b><small>{roleLabel({ role: r.actorRole === 'main_admin' ? 'main_admin' : 'admin', adminType: r.actorAdminType })}</small></td>
                        <td>{actionLabel(r.action)}<span className="sub">{r.entity}{r.entityId ? ` · ${String(r.entityId).slice(-6)}` : ''}</span></td>
                        <td style={{ color: 'var(--info)', fontSize: 13.5 }}>{isOpen ? 'Hide' : 'Show'}</td>
                      </tr>
                      {isOpen && <tr style={{ cursor: 'default' }}><td colSpan={4}><pre className="pt-json">{JSON.stringify({ before: r.before, after: r.after, at: r.at }, null, 2)}</pre></td></tr>}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {data && data.items.length >= limit && limit < 200 && <div className="pt-pager"><Button variant="ghost" size="sm" loading={loading} onClick={() => setLimit((l) => Math.min(200, l + 50))}>Load 50 more</Button></div>}
      </section>
    </>
  );
}
