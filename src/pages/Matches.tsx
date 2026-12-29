import { useMemo, useState } from 'react';
import { ComingSoon, Crest, Empty, LeagueHead, SampleNote, teamName } from '../components/LeagueBits';
import { LIVE, FIXTURES, RESULTS, TEAMS, fmtDate, fmtTime, teamById } from '../data/league';

export const mainClass = 'lg-page';
export const meta = { title: 'Matches | ICL T10', description: 'ICL T10 Season 1 fixtures and results: 15 to 25 March 2027 in Hyderabad and Amaravati.' };

function MatchesBoard() {
  const [tab, setTab] = useState<'fixtures' | 'results'>('fixtures');
  const [team, setTeam] = useState('');
  const [venue, setVenue] = useState('');
  const [hide, setHide] = useState(false);

  const list = useMemo(() => FIXTURES.filter((f) =>
    (!team || f.a === team || f.b === team) && (!venue || f.venue === venue)), [team, venue]);
  return (
    <>
      <LeagueHead preview={tab === 'results'} title="Matches" intro="Season 1 runs from 15 to 25 March 2027, across Hyderabad and Amaravati." here="/matches" />
      <section className="lg-body">
        <div className="lg-wrap">
          <div className="lg-toolbar">
            <div className="lg-seg" role="tablist" aria-label="Fixtures or results">
              {(['fixtures', 'results'] as const).map((t) => (
                <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'is-on' : undefined} onClick={() => setTab(t)}>{t === 'fixtures' ? 'Fixtures' : 'Results'}</button>
              ))}
            </div>
            <label className="lg-select"><span className="visually-hidden">Season</span>
              <select aria-label="Season" defaultValue="1"><option value="1">Season 1 (2027)</option></select>
            </label>
            <label className="lg-select"><span className="visually-hidden">Team</span>
              <select aria-label="Team" value={team} onChange={(e) => setTeam(e.target.value)}>
                <option value="">All teams</option>{TEAMS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </label>
            <label className="lg-select"><span className="visually-hidden">Venue</span>
              <select aria-label="Venue" value={venue} onChange={(e) => setVenue(e.target.value)}>
                <option value="">All venues</option><option>Hyderabad</option><option>Amaravati</option>
              </select>
            </label>
            <button className="lg-reset" onClick={() => { setTeam(''); setVenue(''); }}>Reset</button>
          </div>

          {tab === 'results' ? (
            <>
              <SampleNote>Preview data: invented scores that show how finished matches will look. Real results start on 15 March 2027.</SampleNote>
              <div className="lg-month">
                {RESULTS.filter((r) => (!team || r.a === team || r.b === team)).map((r) => {
                  const f = FIXTURES[r.no - 1]; const A = teamById(r.a), B = teamById(r.b);
                  const aWin = r.text.startsWith(A.name);
                  return (
                    <article className="lg-fx" key={r.no}>
                      <p className="lg-fx__head">{r.text}</p>
                      <div className="lg-fx__band">
                        <div className="lg-fx__side" style={{ ['--c1' as string]: A.c1, ['--c2' as string]: A.c2, opacity: aWin ? 1 : 0.7 }}>
                          <Crest id={r.a} size={72} /><strong>{A.name}</strong><span className="lg-fx__score">{r.sa}<small> 10.0</small></span>
                        </div>
                        <span className="lg-fx__vs">VS</span>
                        <div className="lg-fx__side lg-fx__side--r" style={{ ['--c1' as string]: B.c1, ['--c2' as string]: B.c2, opacity: aWin ? 0.7 : 1 }}>
                          <span className="lg-fx__score"><small>10.0 </small>{r.sb}</span><strong>{B.name}</strong><Crest id={r.b} size={72} />
                        </div>
                      </div>
                      <div className="lg-fx__foot">
                        <div><b>{f.stage} · {fmtDate(f.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}, {fmtTime(f.time)}</b><span>{f.venue === 'Hyderabad' ? 'Gachibowli Stadium, Hyderabad' : 'Amaravati Cricket Ground, Amaravati'}</span></div>
                        <div className="lg-fx__btns"><a href="/coming-soon"><i className="bi bi-play-circle" aria-hidden="true" /> Highlights</a><a href="/coming-soon"><i className="bi bi-bar-chart" aria-hidden="true" /> Report</a></div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <SampleNote>Preview schedule. Pairings and times are confirmed once all eight franchises are announced.</SampleNote>
              {list.length === 0 && <Empty icon="bi-calendar-x" title="No matches found" text="Try a different team or venue." />}
              {list.length > 0 && (
                <div className="lg-month">
                  <div className="lg-month__bar"><h2>{fmtDate(list[0].date, { month: 'long', year: 'numeric' })}</h2>
                    <button className="lg-hide" onClick={() => setHide(!hide)} aria-expanded={!hide}>{hide ? 'Show' : 'Hide'} <i className={`bi bi-chevron-${hide ? 'down' : 'up'}`} aria-hidden="true" /></button></div>
                  {!hide && list.map((f) => {
                    const A = f.a.startsWith('tbd') ? null : teamById(f.a);
                    const B = f.b.startsWith('tbd') ? null : teamById(f.b);
                    return (
                      <article className="lg-fx" key={f.no}>
                        <p className="lg-fx__head">{f.stage === 'Final' ? 'Grand Final' : `Match ${f.no}`} · {f.stage}</p>
                        <div className="lg-fx__band">
                          <div className="lg-fx__side" style={{ ['--c1' as string]: A?.c1 ?? '#1c2a6b', ['--c2' as string]: A?.c2 ?? '#3a4a9a' }}>
                            <Crest id={f.a} size={72} /><strong>{teamName(f.a)}</strong>
                          </div>
                          <span className="lg-fx__vs">VS</span>
                          <div className="lg-fx__side lg-fx__side--r" style={{ ['--c1' as string]: B?.c1 ?? '#1c2a6b', ['--c2' as string]: B?.c2 ?? '#3a4a9a' }}>
                            <strong>{teamName(f.b)}</strong><Crest id={f.b} size={72} />
                          </div>
                        </div>
                        <div className="lg-fx__foot">
                          <div><b>{f.stage} · {fmtDate(f.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}, {fmtTime(f.time)}</b><span>{f.venue === 'Hyderabad' ? 'Gachibowli Stadium, Hyderabad' : 'Amaravati Cricket Ground, Amaravati'}</span></div>
                          <div className="lg-fx__btns"><a href="/coming-soon"><i className="bi bi-bell" aria-hidden="true" /> Remind me</a><a href="/coming-soon"><i className="bi bi-ticket-perforated" aria-hidden="true" /> Tickets</a></div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}

export default function Matches() {
  return LIVE.matches ? <MatchesBoard /> : <ComingSoon title="Matches" here="/matches" icon="bi-calendar-event" />;
}
