import React from 'react';
import { useApp } from '../../context/AppContext';
import { useFranchises, useFixtures } from '../../hooks/useLeagueData';
import { ChevronRight, MapPin, CalendarDays, Ticket, Radio } from 'lucide-react';
import type { Franchise, Fixture as Match } from '../../types';

const Crest: React.FC<{ team?: Franchise; size?: string }> = ({ team, size = 'w-16 h-16 sm:w-24 sm:h-24' }) => (
  <div className={`${size} overflow-hidden border border-white/20 bg-white/5 flex-shrink-0`}>
    {team?.crestImage ? (
      <img src={team.crestImage} alt={team.name} className="w-full h-full object-cover" />
    ) : (
      <div className="w-full h-full flex items-center justify-center font-bebas text-2xl sm:text-4xl text-white bg-accent/15">{team?.shortCode ?? '—'}</div>
    )}
  </div>
);

export const UpcomingFixturesStrip: React.FC = () => {
  const { setCurrentPage, navigateToBookingForMatch, openKreedaBoundaryModal } = useApp();
  const { franchises } = useFranchises();
  const { fixtures } = useFixtures();

  const live = fixtures.find((m) => m.status === 'live');
  const featured: Match | undefined = live ?? fixtures[0];
  const rest = fixtures.filter((m) => m.id !== featured?.id).slice(0, 3);
  const team = (id: string) => franchises.find((f) => f.id === id);

  const act = (m: Match) =>
    m.ticketsAvailable
      ? navigateToBookingForMatch(m.id)
      : openKreedaBoundaryModal({
          title: 'Live scoring is on the Kreeda app',
          message: `Ball-by-ball scoring, wagon wheels and the scorecard for match ${m.matchNo} are served by the Kreeda app.`,
        });

  return (
    <section className="arena adaptive grid-fx relative overflow-hidden w-full border-b border-white/10 px-4 sm:px-8 lg:px-12 xl:px-16 py-14 sm:py-20 lg:py-24">
      <span aria-hidden="true" className="watermark right-[-2%] top-6 hidden sm:block">MATCHDAY</span>
      <div data-reveal="fade" className="mx-auto w-full max-w-7xl space-y-10">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-3 max-w-2xl">
            <span className="block h-1 w-14 bg-accent" aria-hidden="true" />
            <h2 className="font-bebas text-4xl sm:text-5xl lg:text-6xl leading-[0.98] tracking-wide text-white">Next up on the pitch</h2>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--kreeda-text-secondary)]">
              Ten overs a side across Uppal, Visakhapatnam, Amaravati and Kadapa. Book a seat or follow live scoring on Kreeda.
            </p>
          </div>
          <button onClick={() => setCurrentPage('fixtures')} className="self-start md:self-auto inline-flex items-center gap-1.5 text-sm font-bold text-accent-ink hover:text-white transition">
            Full fixture calendar <ChevronRight className="w-4 h-4" />
          </button>
        </header>

        {featured ? (
          <div data-stagger="split" className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Featured match */}
            <article data-reveal="left" className={`panel ${rest.length ? 'lg:col-span-8' : 'lg:col-span-12'} relative overflow-hidden p-6 sm:p-9 ${featured.status === 'live' ? '!border-danger/70 pulse-ring' : ''}`}>
              <span aria-hidden="true" className="absolute -left-4 -bottom-10 font-bebas text-[14rem] leading-none text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,0.06)]">VS</span>
              <div className="relative flex items-center justify-between gap-3 text-xs sm:text-sm">
                <span className="font-semibold text-[var(--kreeda-text-secondary)]">{featured.stage} · Match {featured.matchNo}</span>
                {featured.status === 'live' ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-danger/15 border border-danger/50 text-danger font-bold"><Radio className="w-3.5 h-3.5" /> Live now</span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white"><CalendarDays className="w-4 h-4 text-accent-ink" />{featured.date} · {featured.time}</span>
                )}
              </div>

              <div className="relative mt-8 grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-8">
                {[team(featured.team1Id), team(featured.team2Id)].map((t, i) => (
                  <React.Fragment key={i}>
                    {i === 1 && (
                      <div className="text-center">
                        {featured.status === 'live' && featured.team1Score && featured.team2Score ? (
                          <div className="font-bebas text-3xl sm:text-5xl text-accent-ink leading-none">{featured.team1Score.split(' ')[0]}<span className="text-white/40 mx-2 text-xl">–</span>{featured.team2Score.split(' ')[0]}</div>
                        ) : (
                          <div className="font-bebas text-4xl sm:text-6xl text-accent-ink leading-none">VS</div>
                        )}
                      </div>
                    )}
                    <div className={`flex flex-col items-center gap-3 text-center ${i === 1 ? '' : ''}`}>
                      <Crest team={t} />
                      <div>
                        <div className="font-bebas text-xl sm:text-3xl leading-none tracking-wide text-white">{t?.name ?? 'To be announced'}</div>
                        <div className="mt-1 text-xs text-[var(--kreeda-text-muted)]">{t?.hub}</div>
                      </div>
                    </div>
                  </React.Fragment>
                ))}
              </div>

              <div className="relative mt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-white/10 pt-5">
                <span className="inline-flex items-center gap-2 text-sm text-[var(--kreeda-text-secondary)]"><MapPin className="w-4 h-4 text-accent-ink" />{featured.venue}, {featured.city}</span>
                <div className="flex flex-wrap gap-3">
                  <button onClick={() => act(featured)} className="inline-flex items-center gap-2 px-5 py-3 bg-accent hover:bg-accent-hover text-white font-bold text-sm btn-tactile">
                    {featured.ticketsAvailable ? <><Ticket className="w-4 h-4" /> Book tickets</> : <><Radio className="w-4 h-4" /> Follow live on Kreeda</>}
                  </button>
                  <button
                    onClick={() => openKreedaBoundaryModal({ title: 'Scorecard on Kreeda', message: 'Official scorecards and points are recorded in the Kreeda app.' })}
                    className="px-5 py-3 border border-white/25 text-white hover:border-accent font-semibold text-sm btn-tactile"
                  >
                    Scorecard
                  </button>
                </div>
              </div>
            </article>

            {/* Upcoming list */}
            {rest.length > 0 && (
              <div data-reveal="right" className="lg:col-span-4 flex flex-col gap-3">
                {rest.map((m) => {
                  const a = team(m.team1Id), b = team(m.team2Id);
                  return (
                    <button key={m.id} onClick={() => act(m)} className="panel group text-left p-4 flex items-center gap-4">
                      <div className="flex -space-x-2">
                        <Crest team={a} size="w-11 h-11" />
                        <Crest team={b} size="w-11 h-11" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-sm text-white truncate">{a?.shortCode ?? a?.name} vs {b?.shortCode ?? b?.name}</div>
                        <div className="text-xs text-[var(--kreeda-text-muted)] truncate">{m.date} · {m.city}</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-accent-ink group-hover:translate-x-1 transition-transform" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="panel p-10 text-center text-[var(--kreeda-text-secondary)]">The fixture list will appear here once the schedule is published.</div>
        )}
      </div>
    </section>
  );
};
