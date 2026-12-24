import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Crest, Empty, LeagueHead } from '../components/LeagueBits';
import { AUCTION_START, SOLD, TEAMS, UNSOLD, daysTo, inr, purse, teamById } from '../data/league';

export const mainClass = 'lg-page';
export const meta = { title: 'Auction | ICL T10', description: 'The ICL T10 Season 1 player auction, 25 to 30 January 2027: eight franchises, ₹6 lakh wallets, 16-player squads.' };

const TABS = ['Overview', 'Sold', 'Unsold', 'Teams', 'Videos'] as const;

export default function Auction() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Overview');
  const left = Math.max(0, daysTo(AUCTION_START));
  const spent = SOLD.reduce((t, p) => t + p.price, 0);
  const stats = [
    { n: inr(spent), l: 'Total spent' }, { n: String(SOLD.length), l: 'Players sold' }, { n: String(UNSOLD.length), l: 'Players unsold' }, { n: String(128 - SOLD.length), l: 'Squad places to fill' },
  ];
  const top = SOLD[0];

  return (
    <>
      <LeagueHead preview className="lg-head--auction" here="/auction" title={<>ICL T10 Auction <em>2027</em></>}>
        <div className="lg-subtabs" role="tablist" aria-label="Auction sections">
          {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'is-on' : undefined} onClick={() => setTab(t)}>{t}</button>)}
        </div>
      </LeagueHead>
      <section className="lg-body">
        <div className="lg-wrap">
          <p className="lg-info"><span><i className="bi bi-calendar3" aria-hidden="true" /> 25 – 30 Jan 2027</span><span><i className="bi bi-clock" aria-hidden="true" /> {left} days to go</span><span><i className="bi bi-geo-alt" aria-hidden="true" /> Hyderabad</span></p>

          {tab === 'Overview' && (
            <>
              <div className="lg-aucthero"><div className="lg-aucthero__art"><b>{inr(top.price)}</b><span>Highest bid so far · {top.name}</span></div><div className="lg-aucthero__side"><small>Most expensive player</small><h3>{top.name}</h3><p className="lg-aucthero__price">{inr(top.price)}</p><p>Sold to {teamById(top.team).name}</p><small>Auction overview</small><p>Preview figures for a ₹6 lakh wallet and 16-player squads. Live results appear here from 25 January 2027.</p><Link to="/player-registration">Register as a player →</Link></div></div>
              <div className="lg-statrow">{stats.map((s) => <div key={s.l}><b>{s.n}</b><span>{s.l}</span></div>)}</div>
              <div className="lg-two">
                <div>
                  <h2 className="lg-h2">Team purses</h2>
                  <div className="lg-tiles">
                    {TEAMS.map((t) => { const pu = purse(t.id); return (
                      <Link to="/teams" className="lg-tile" key={t.id} style={{ ['--c1' as string]: t.c1, ['--c2' as string]: t.c2 }}>
                        <Crest id={t.id} size={40} /><i className="bi bi-arrow-right" aria-hidden="true" />
                        <b>{inr(pu.left)}</b><span>{pu.n} players · {16 - pu.n} to fill</span>
                      </Link>
                    ); })}
                  </div>
                </div>
                <div>
                  <h2 className="lg-h2">Top buys</h2>
                  <ol className="lg-rows">{SOLD.slice(0, 10).map((p, i) => (<li key={p.id}><span>{i + 1}</span><Crest id={p.team} size={32} /><b>{p.name}</b><em>{p.role}</em><strong>{inr(p.price)}</strong></li>))}</ol>
                  <h2 className="lg-h2">How it works</h2>
                  <ol className="lg-steps">
                    <li>Registered players are placed in pools by role.</li>
                    <li>Franchises bid live; the highest bid wins the player.</li>
                    <li>Every squad needs 16 players within the ₹6 lakh wallet.</li>
                  </ol>
                  <Link className="tat-btn tat-btn--primary" to="/player-registration">Register as a player</Link>
                </div>
              </div>
            </>
          )}
          {tab === 'Sold' && <ol className="lg-rows">{SOLD.map((p, i) => (<li key={p.id}><span>{i + 1}</span><Crest id={p.team} size={32} /><b>{p.name}</b><em>{p.role} · {teamById(p.team).name}</em><strong>{inr(p.price)}</strong></li>))}</ol>}
          {tab === 'Unsold' && <ol className="lg-rows">{UNSOLD.map((p, i) => (<li key={p.name}><span>{i + 1}</span><b>{p.name}</b><em>{p.role}</em><strong>Base {inr(p.base)}</strong></li>))}</ol>}
          {tab === 'Videos' && <Empty icon="bi-camera-video" title="Auction videos coming soon" text="Highlights and press conferences appear here during the auction." cta={{ href: '/videos', label: 'All videos' }} />}
          {tab === 'Teams' && (
            <div className="lg-purses lg-purses--grid">
              {TEAMS.map((t) => { const pu = purse(t.id); return (
                <div className="lg-purse" key={t.id}><Crest id={t.id} size={44} /><div><strong>{t.name}</strong><span>Squad {pu.n} / 16 · spent {inr(pu.spent)}</span></div><div className="lg-purse__amt"><b>{inr(pu.left)}</b><span>purse left</span></div></div>
              ); })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
