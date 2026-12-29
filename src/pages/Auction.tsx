import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Crest, Empty, LeagueHead } from '../components/LeagueBits';
import { AUCTION_END, AUCTION_START, SQUAD_SIZE, TEAMS, WALLET, daysTo, fmtDate, inr } from '../data/league';

export const mainClass = 'lg-page';
export const meta = { title: 'Auction | ICL T10', description: 'The ICL T10 Season 1 player auction: eight franchises, ₹6 lakh wallets, 16-player squads.' };

const TABS = ['Overview', 'Sold', 'Unsold', 'Teams', 'Videos'] as const;
const long = { day: 'numeric', month: 'long', year: 'numeric' } as const;

export default function Auction() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Overview');
  const toStart = daysTo(AUCTION_START);
  const toEnd = daysTo(AUCTION_END);
  const when = AUCTION_START === AUCTION_END
    ? fmtDate(AUCTION_START, long)
    : `${fmtDate(AUCTION_START, { day: 'numeric', month: 'long' })} to ${fmtDate(AUCTION_END, long)}`;
  const status = toStart > 1 ? `${toStart} days to go` : toStart === 1 ? 'Tomorrow' : toEnd >= 0 ? 'Auction day' : 'Completed';
  const pending = (what: string) => (
    <Empty icon="bi-hammer" title="Not started yet" text={`${what} appear here once the auction begins on ${fmtDate(AUCTION_START, long)}.`} />
  );

  return (
    <>
      <LeagueHead className="lg-head--auction" here="/auction" title={<>ICL T10 Auction <em>{new Date(AUCTION_START).getFullYear()}</em></>}>
        <div className="lg-subtabs" role="tablist" aria-label="Auction sections">
          {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'is-on' : undefined} onClick={() => setTab(t)}>{t}</button>)}
        </div>
      </LeagueHead>
      <section className="lg-body">
        <div className="lg-wrap">
          <p className="lg-info"><span><i className="bi bi-calendar3" aria-hidden="true" /> {when}</span><span><i className="bi bi-clock" aria-hidden="true" /> {status}</span><span><i className="bi bi-geo-alt" aria-hidden="true" /> Hyderabad</span></p>

          {tab === 'Overview' && (
            <>
              <div className="lg-statrow">
                {[{ n: String(TEAMS.length), l: 'Franchises' }, { n: inr(WALLET), l: 'Wallet per franchise' }, { n: String(SQUAD_SIZE), l: 'Players per squad' }, { n: String(TEAMS.length * SQUAD_SIZE), l: 'Squad places to fill' }].map((s) => <div key={s.l}><b>{s.n}</b><span>{s.l}</span></div>)}
              </div>
              <div className="lg-two">
                <div>
                  <h2 className="lg-h2">Franchises</h2>
                  <div className="lg-tiles">
                    {TEAMS.map((t) => (
                      <Link to="/teams" className="lg-tile" key={t.id} style={{ ['--c1' as string]: t.c1, ['--c2' as string]: t.c2 }}>
                        <Crest id={t.id} size={40} /><i className="bi bi-arrow-right" aria-hidden="true" />
                        <b>{inr(WALLET)}</b><span>0 / {SQUAD_SIZE} players</span>
                      </Link>
                    ))}
                  </div>
                </div>
                <div>
                  <h2 className="lg-h2">How it works</h2>
                  <ol className="lg-steps">
                    <li>Registered players are placed in pools by role.</li>
                    <li>Franchises bid live; the highest bid wins the player.</li>
                    <li>Every squad needs {SQUAD_SIZE} players within the {inr(WALLET)} wallet.</li>
                  </ol>
                  <Link className="tat-btn tat-btn--primary" to="/player-registration">Register as a player</Link>
                </div>
              </div>
            </>
          )}
          {tab === 'Sold' && pending('Sold players and prices')}
          {tab === 'Unsold' && pending('Unsold players')}
          {tab === 'Teams' && (
            <div className="lg-purses lg-purses--grid">
              {TEAMS.map((t) => (
                <div className="lg-purse" key={t.id}><Crest id={t.id} size={44} /><div><strong>{t.name}</strong><span>Squad 0 / {SQUAD_SIZE}</span></div><div className="lg-purse__amt"><b>{inr(WALLET)}</b><span>purse left</span></div></div>
              ))}
            </div>
          )}
          {tab === 'Videos' && <Empty icon="bi-camera-video" title="Coming soon" text="Auction highlights and press conferences will appear here." />}
        </div>
      </section>
    </>
  );
}
