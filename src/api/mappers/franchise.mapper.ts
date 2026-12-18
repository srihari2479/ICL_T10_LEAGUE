import type { Franchise, StateType } from '../../types';
import type { FranchiseDto } from '../types';

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Sample records created by the backend's /dev/seed must never reach a production build. */
export const isDemoRecord = (r: { code?: string }) => import.meta.env.PROD && /^DEMO/i.test(r.code ?? '');

const toState = (region?: string): StateType => (/andhra|ap\b/i.test(region ?? '') ? 'Andhra Pradesh' : 'Telangana');

/**
 * The API owns identity + status; presentation-only content (colours, crest, squad, tagline, owners)
 * is not served by the backend yet, so it is layered from the static catalogue by matching name/code.
 */
export function mapFranchises(dtos: FranchiseDto[], catalogue: Franchise[]): Franchise[] {
  return dtos
    .filter((d) => !isDemoRecord(d) && d.status !== 'inactive')
    .map((d) => {
      const base = catalogue.find((c) => norm(c.name) === norm(d.name) || norm(c.shortCode) === norm(d.code) || c.id === d.code.toLowerCase());
      if (base) return { ...base, name: d.name, apiId: d._id };
      return {
        id: d._id,
        apiId: d._id,
        name: d.name,
        shortCode: d.code.slice(0, 4).toUpperCase(),
        zone: d.region ?? '',
        hub: '',
        state: toState(d.region),
        catchmentDistricts: [],
        primaryColor: '#FF5500',
        secondaryColor: '#F59E0B',
        accentColor: '#FDBA74',
        gradient: 'from-orange-950 via-slate-900 to-slate-950',
        tagline: '',
        homeVenue: '',
        ownerGroup: '',
        mentor: '',
        headCoach: '',
        squad: [],
        description: '',
        crestImage: d.logoUrl && /^https:\/\//.test(d.logoUrl) ? d.logoUrl : undefined,
      } satisfies Franchise;
    });
}
