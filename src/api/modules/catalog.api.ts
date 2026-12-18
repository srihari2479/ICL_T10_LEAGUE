import { http, seg } from '../http';
import type {
  DistrictDto,
  FranchiseDto,
  GeoResolveDto,
  HubDto,
  KitProductDto,
  Listed,
  SeasonDto,
  StateDto,
  VenueDto,
} from '../types';

const pub = { auth: false } as const;

export const catalogApi = {
  seasons: () => http.get<Listed<SeasonDto>>('/seasons', undefined, pub),
  season: (id: string) => http.get<SeasonDto>(`/seasons/${seg(id)}`, undefined, pub),
  franchises: () => http.get<Listed<FranchiseDto>>('/franchises', undefined, pub),
  states: () => http.get<Listed<StateDto>>('/geo/states', undefined, pub),
  districts: (stateId?: string) => http.get<Listed<DistrictDto>>('/geo/districts', { stateId }, pub),
  hubs: (stateId?: string) => http.get<Listed<HubDto>>('/geo/hubs', { stateId }, pub),
  venues: () => http.get<Listed<VenueDto>>('/venues', undefined, pub),
  resolveDistrict: (seasonId: string, districtId: string) =>
    http.get<GeoResolveDto>('/geo/resolve', { seasonId, districtId }, pub),
  products: () => http.get<Listed<KitProductDto>>('/products', undefined, pub),
};
