import { useState } from 'react';
import { ComingSoon, LeagueHead } from '../components/LeagueBits';
import { LIVE, TEAMS, leaderboard, teamById } from '../data/league';
import { Crest } from '../components/LeagueBits';

export const mainClass = 'lg-page';
export const meta = { title: 'Stats | ICL T10', description: 'ICL T10 Season 1 statistics: most runs, most wickets, strike rates, economy and awards.' };

const CATS: { group: string; items: { id: string; label: string; cols: string[] }[] }[] = [
  { group: 'Batting', items: [
    { id: 'runs', label: 'Most Runs', cols: ['Mts', 'SR', 'Avg', 'Runs'] },
    { id: 'hs', label: 'Highest Score', cols: ['Opp', 'Balls', 'SR', 'Score'] },
    { id: 'sr', label: 'Best Strike Rate', cols: ['Mts', 'Runs', 'Balls', 'SR'] },
    { id: 'sixes', label: 'Most Sixes', cols: ['Mts', 'Runs', 'Fours', 'Sixes'] },
    { id: 'fours', label: 'Most Fours', cols: ['Mts', 'Runs', 'Sixes', 'Fours'] },
  ] },
  { group: 'Bowling', items: [
    { id: 'wkts', label: 'Most Wickets', cols: ['Mts', 'Econ', 'Avg', 'Wkts'] },
    { id: 'econ', label: 'Best Economy', cols: ['Mts', 'Overs', 'Wkts', 'Econ'] },
    { id: 'bbi', label: 'Best Figures', cols: ['Opp', 'Overs', 'Econ', 'BBI'] },
    { id: 'dots', label: 'Most Dot Balls', cols: ['Mts', 'Overs', 'Econ', 'Dots'] },
  ] },
  { group: 'Fielding', items: [
    { id: 'catches', label: 'Most Catches', cols: ['Mts', 'Dismissals', 'Stumpings', 'Catches'] },
  ] },
  { group: 'Awards', items: [
    { id: 'mvp', label: 'Most Valuable Player', cols: ['Mts', 'Bat pts', 'Bowl pts', 'Points'] },
  ] },
];

const ICON: Record<string, string> = { Batting: 'bi-lightning-charge', Bowling: 'bi-bullseye', Fielding: 'bi-hand-index', Awards: 'bi-award' };
const CAPS: Record<string, string> = { runs: 'Orange Cap', wkts: 'Purple Cap', mvp: 'MVP' };

function StatsBoard() {
  const [id, setId] = useState('runs');
  const [team, setTeam] = useState('');
  const rows = leaderboard(id, team);
  const cur = CATS.flatMap((g) => g.items).find((i) => i.id === id)!;

  return (
    <>
      <LeagueHead preview title="Stats" intro="Leaderboards across batting, bowling, fielding and awards." here="/stats" />
      <section className="lg-body">
        <div className="lg-wrap">
          <div className="lg-toolbar">
            <label className="lg-select"><span className="visually-hidden">Season</span>
              <select aria-label="Season" defaultValue="1"><option value="1">Season 1 (2027)</option></select>
            </label>
            <label className="lg-select"><span className="visually-hidden">Nationality</span>
              <select aria-label="Nationality" defaultValue=""><option value="">All Nationalities</option><option>Indian</option><option>Overseas</option></select>
            </label>
            <label className="lg-select"><span className="visually-hidden">Team</span>
              <select aria-label="Team" value={team} onChange={(e) => setTeam(e.target.value)}>
                <option value="">All teams</option>{TEAMS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </label>
            <button className="lg-reset" onClick={() => setTeam('')}>Reset</button>
          </div>
          <div className="lg-stats">
            <nav className="lg-stats__menu" aria-label="Stat categories">
              {CATS.map((g) => (
                <div key={g.group}>
                  <h3><i className={`bi ${ICON[g.group]}`} aria-hidden="true" /> {g.group}</h3>
                  {g.items.map((i) => (
                    <button key={i.id} className={i.id === id ? 'is-on' : undefined} aria-current={i.id === id ? 'true' : undefined} onClick={() => setId(i.id)}>{i.label}</button>
                  ))}
                </div>
              ))}
            </nav>
            <div className="lg-stats__main">
              <div className="lg-card">
                <h2 className="lg-card__title">{cur.label}</h2>
                <div className="lg-table-wrap">
                  <table className="lg-table">
                    <thead><tr><th>Player</th><th>Team</th>{cur.cols.map((c, k) => <th key={c} className={k === cur.cols.length - 1 ? 'is-key' : undefined}>{c}</th>)}</tr></thead>
                    <tbody>
                      {rows.map(({ p, cells }, r) => (
                        <tr key={p.id} className={r === 0 ? 'is-lead' : undefined}>
                          <td><div className="lg-pl"><span className="lg-rank">{r + 1}</span><span className="lg-ava">{p.name.split(' ').map((w) => w[0]).join('')}</span><span className="lg-who">{r === 0 && CAPS[id] && <em className="lg-cap">{CAPS[id]}</em>}<b>{p.name}</b></span></div></td>
                          <td title={teamById(p.team).name}><Crest id={p.team} size={30} /></td>
                          {cells.map((c, k) => <td key={k} className={k === cells.length - 1 ? 'is-key' : undefined}>{c}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="lg-card__foot"><i className="bi bi-info-circle" aria-hidden="true" /> Preview data. Real leaderboards go live after the first match on 15 March 2027.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function Stats() {
  return LIVE.stats ? <StatsBoard /> : <ComingSoon title="Stats" here="/stats" icon="bi-bar-chart-line" text="Leaderboards and awards appear here once the first match has been played." />;
}
