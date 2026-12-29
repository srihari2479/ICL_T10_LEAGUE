import { useMemo, useState } from 'react';
import { ComingSoon, Empty, LeagueHead, SampleNote } from '../components/LeagueBits';
import { LIVE, TEAMS, VIDEOS, VIDEO_CATS, fmtDate } from '../data/league';

export const mainClass = 'lg-page';
export const meta = { title: 'Videos | ICL T10', description: 'ICL T10 videos: season previews, auction explainers, player spotlights and venue stories.' };

function VideosBoard() {
  const [cat, setCat] = useState('');
  const [team, setTeam] = useState('');
  const [shown, setShown] = useState(6);
  const list = useMemo(() => VIDEOS.filter((v) => (!cat || v.cat === cat) && (!team || v.team === team)), [cat, team]);

  return (
    <>
      <LeagueHead preview title="All Videos" intro="Previews, explainers and stories from the road to Season 1." here="/videos" />
      <section className="lg-body">
        <div className="lg-wrap">
          <div className="lg-toolbar">
            <label className="lg-select"><span className="visually-hidden">Category</span>
              <select aria-label="Category" value={cat} onChange={(e) => { setCat(e.target.value); setShown(6); }}>
                <option value="">All categories</option>{VIDEO_CATS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="lg-select"><span className="visually-hidden">Season</span>
              <select aria-label="Season" defaultValue="1"><option value="1">Season 1 (2027)</option></select>
            </label>
            <label className="lg-select"><span className="visually-hidden">Team</span>
              <select aria-label="Team" value={team} onChange={(e) => { setTeam(e.target.value); setShown(6); }}>
                <option value="">All teams</option>{TEAMS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </label>
            <button className="lg-reset" onClick={() => { setCat(''); setTeam(''); setShown(6); }}>Reset</button>
          </div>
                    {list[0] && (
            <a className="lg-feature" href="/coming-soon">
              <span className="lg-feature__copy">
                <span className="lg-video__cat">{list[0].cat}</span>
                <h2>{list[0].title}</h2>
                <time dateTime={list[0].date}>{fmtDate(list[0].date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</time>
                <span className="lg-feature__play"><i className="bi bi-play-fill" aria-hidden="true" /></span>
              </span>
              <span className="lg-feature__img"><img src={list[0].img} alt="" width="960" height="540" /></span>
            </a>
          )}
          {list.length === 0 ? <Empty icon="bi-camera-video-off" title="No videos match" text="Try another category or team." /> : (
            <div className="lg-videos">
              {list.slice(1, shown + 1).map((v) => (
                <a className="lg-video" href="/coming-soon" key={v.id}>
                  <span className="lg-video__thumb">
                    <img src={v.img} alt="" loading="lazy" width="640" height="360" />
                    <span className="lg-video__play" aria-hidden="true"><i className="bi bi-play-fill" /></span>
                    <span className="lg-video__len">{v.len}</span>
                  </span>
                  <span className="lg-video__cat">{v.cat}</span>
                  <strong>{v.title}</strong>
                  <time dateTime={v.date}>{fmtDate(v.date, { day: 'numeric', month: 'short', year: 'numeric' })}</time>
                </a>
              ))}
            </div>
          )}
          {shown + 1 < list.length && <div className="lg-more"><button className="tat-btn tat-btn--primary" onClick={() => setShown(shown + 6)}>More</button></div>}
        </div>
      </section>
    </>
  );
}

export default function Videos() {
  return LIVE.videos ? <VideosBoard /> : <ComingSoon title="Videos" here="/videos" icon="bi-camera-video" text="Season previews, auction explainers and player stories will appear here as they are published." />;
}
