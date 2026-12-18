import { useMemo } from 'react';
import { catalogApi, fixturesApi, contentApi } from '../api';
import type { DistrictDto, KitProductDto, NewsDto, PartnerDto, SeasonDto, SponsorshipPackageDto } from '../api';
import { mapFranchises, isDemoRecord } from '../api/mappers/franchise.mapper';
import { mapFixtures } from '../api/mappers/fixture.mapper';
import { mapNews, mapPartners } from '../api/mappers/content.mapper';
import { NEWS_DATA } from '../data/mediaData';
import { PARTNERS_DATA } from '../data/sponsorsData';
import { FRANCHISES_DATA } from '../data/franchisesData';
import { FIXTURES_DATA } from '../data/fixturesData';
import type { Fixture, Franchise, NewsItem, Partner } from '../types';
import { useResource } from './useResource';

/** 'api' = served by the backend; 'static' = bundled catalogue used while loading, on error, or when the backend has no records yet. */
export type DataSource = 'api' | 'static';

const SEASON_PRIORITY: SeasonDto['status'][] = ['registration_open', 'in_progress', 'registration_closed', 'completed'];

export function useActiveSeason() {
  const r = useResource('seasons', catalogApi.seasons);
  const season = useMemo(() => {
    const items = (r.data?.items ?? []).filter((s) => !isDemoRecord(s));
    return [...items].sort((a, b) => SEASON_PRIORITY.indexOf(a.status) - SEASON_PRIORITY.indexOf(b.status)).find((s) => SEASON_PRIORITY.includes(s.status));
  }, [r.data]);
  return { season, loading: r.loading, error: r.error };
}

export function useFranchises(): { franchises: Franchise[]; source: DataSource; loading: boolean } {
  const r = useResource('franchises', catalogApi.franchises);
  return useMemo(() => {
    const mapped = r.data ? mapFranchises(r.data.items, FRANCHISES_DATA) : [];
    return mapped.length
      ? { franchises: mapped, source: 'api' as const, loading: r.loading }
      : { franchises: FRANCHISES_DATA, source: 'static' as const, loading: r.loading };
  }, [r.data, r.loading]);
}

export function useFixtures(): { fixtures: Fixture[]; source: DataSource; loading: boolean } {
  const { franchises } = useFranchises();
  const { season } = useActiveSeason();
  const fx = useResource('fixtures:' + (season?._id ?? 'all'), () => fixturesApi.list({ seasonId: season?._id }));
  const ven = useResource('venues', catalogApi.venues);
  return useMemo(() => {
    const mapped = fx.data ? mapFixtures(fx.data.items, franchises, ven.data?.items ?? []) : [];
    return mapped.length
      ? { fixtures: mapped, source: 'api' as const, loading: fx.loading }
      : { fixtures: FIXTURES_DATA, source: 'static' as const, loading: fx.loading };
  }, [fx.data, fx.loading, franchises, ven.data]);
}

/** Registration form lookups: districts must come from the API because the backend validates by id. */
export function useRegistrationLookups() {
  const states = useResource('states', catalogApi.states);
  const districts = useResource('districts', () => catalogApi.districts());
  const products = useResource('products', catalogApi.products);
  const { season, loading: seasonLoading } = useActiveSeason();
  return {
    season,
    states: (states.data?.items ?? []).filter((s) => !isDemoRecord(s)),
    districts: (districts.data?.items ?? []).filter((d) => !isDemoRecord(d)) as DistrictDto[],
    products: (products.data?.items ?? []).filter((p) => !isDemoRecord({ code: p.sku })) as KitProductDto[],
    loading: states.loading || districts.loading || products.loading || seasonLoading,
  };
}

export function useNews(): { items: NewsItem[]; source: DataSource; loading: boolean } {
  const r = useResource('news', () => contentApi.news());
  return useMemo(() => {
    const mapped = r.data ? mapNews((r.data.items as NewsDto[]).filter((n) => !isDemoRecord(n as { code?: string }))) : [];
    return mapped.length ? { items: mapped, source: 'api' as const, loading: r.loading } : { items: NEWS_DATA, source: 'static' as const, loading: r.loading };
  }, [r.data, r.loading]);
}

export function usePartners(): { items: Partner[]; source: DataSource; loading: boolean } {
  const { season } = useActiveSeason();
  const r = useResource('partners:' + (season?._id ?? 'all'), () => contentApi.partners(season?._id));
  return useMemo(() => {
    const mapped = r.data ? mapPartners(r.data.items as PartnerDto[]) : [];
    return mapped.length ? { items: mapped, source: 'api' as const, loading: r.loading } : { items: PARTNERS_DATA, source: 'static' as const, loading: r.loading };
  }, [r.data, r.loading]);
}

export function useSponsorshipPackages() {
  const r = useResource('packages', () => contentApi.sponsorshipPackages());
  return { items: (r.data?.items ?? []) as SponsorshipPackageDto[], loading: r.loading, error: r.error };
}
