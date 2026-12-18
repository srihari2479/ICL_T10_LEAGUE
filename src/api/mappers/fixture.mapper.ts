import type { Fixture, Franchise } from '../../types';
import type { FixtureDto, FixtureStage, VenueDto } from '../types';

const STAGE: Record<FixtureStage, Fixture['stage']> = {
  league: 'League Match',
  qualifier: 'Qualifier 1',
  eliminator: 'Eliminator',
  semi_final: 'Qualifier 2',
  final: 'Grand Finale',
  consolation: 'League Match',
};

function mapStatus(s: string): Fixture['status'] {
  if (s === 'live' || s === 'in_progress') return 'live';
  if (['completed', 'result', 'finalised', 'final', 'abandoned', 'no_result'].includes(s)) return 'completed';
  return 'upcoming';
}

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).toUpperCase() + ' IST';

/**
 * Team ids in the UI are franchise.id (static slug or API id); the API sends franchise _id,
 * so resolve through franchise.apiId. Fixtures whose teams are unknown are dropped.
 */
export function mapFixtures(dtos: FixtureDto[], franchises: Franchise[], venues: VenueDto[]): Fixture[] {
  const byApi = new Map(franchises.map((f) => [f.apiId ?? f.id, f.id]));
  const venueById = new Map(venues.map((v) => [v._id, v]));
  const out: Fixture[] = [];
  for (const d of dtos) {
    const t1 = byApi.get(d.teamAId);
    const t2 = byApi.get(d.teamBId);
    if (!t1 || !t2 || d.status === 'draft') continue;
    const venue = venueById.get(d.venueId);
    out.push({
      id: d._id,
      matchNo: d.matchNo,
      stage: STAGE[d.stage] ?? 'League Match',
      team1Id: t1,
      team2Id: t2,
      date: fmtDate(d.startTime),
      time: fmtTime(d.startTime),
      venue: venue?.name ?? 'Venue to be announced',
      city: venue?.city ?? '',
      status: mapStatus(d.status),
      team1Score: d.score?.teamA,
      team2Score: d.score?.teamB,
      result: d.result?.summary,
      kreedaMatchId: d._id,
      ticketsAvailable: false, // no ticketing endpoints exist in the backend yet
    });
  }
  return out.sort((a, b) => a.matchNo - b.matchNo);
}
