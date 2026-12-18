import { http, seg } from '../http';
import type { NewsDto, Paged, PartnerDto, Listed, PolicyDto, SponsorshipPackageDto } from '../types';

const pub = { auth: false } as const;

export type PolicyKey =
  | 'terms' | 'privacy' | 'refund' | 'kit_fulfilment' | 'grievance'
  | 'sponsorship_terms' | 'accessibility' | 'media_release';

export const contentApi = {
  news: (q: { category?: string; franchiseId?: string; page?: number; limit?: number } = {}) =>
    http.get<Paged<NewsDto>>('/news', { limit: 20, ...q }, pub),
  newsItem: (slug: string) => http.get<NewsDto>(`/news/${seg(slug)}`, undefined, pub),
  partners: (seasonId?: string) => http.get<Listed<PartnerDto>>('/partners', { seasonId }, pub),
  sponsorshipPackages: (seasonId?: string) =>
    http.get<Listed<SponsorshipPackageDto>>('/sponsorship-packages', { seasonId }, pub),
  policy: (key: PolicyKey) => http.get<PolicyDto>(`/policies/${seg(key)}`, undefined, pub),
};
