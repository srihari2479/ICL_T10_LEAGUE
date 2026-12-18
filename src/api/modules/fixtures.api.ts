import { http, seg } from '../http';
import type { FixtureDto, Paged, PointsRowDto } from '../types';

const pub = { auth: false } as const;

export const fixturesApi = {
  list: (q: { seasonId?: string; franchiseId?: string; status?: string; page?: number; limit?: number } = {}) =>
    http.get<Paged<FixtureDto>>('/fixtures', { limit: 100, ...q }, pub),
  one: (id: string) => http.get<FixtureDto>(`/fixtures/${seg(id)}`, undefined, pub),
  live: (id: string) => http.get<Record<string, unknown>>(`/fixtures/${seg(id)}/live`, undefined, pub),
  scorecard: (id: string) => http.get<Record<string, unknown>>(`/fixtures/${seg(id)}/scorecard`, undefined, pub),
  pointsTable: (seasonId: string) =>
    http.get<{ items?: PointsRowDto[] } | PointsRowDto[]>(`/seasons/${seg(seasonId)}/points-table`, undefined, pub),
};
