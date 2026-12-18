/** Backend DTOs — only the fields the website reads. Money is in paise, times are ISO-8601 UTC. */
export interface Paged<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
}
export interface Listed<T> {
  items: T[];
  note?: string;
}

export interface SeasonDto {
  _id: string;
  code: string;
  name: string;
  status: 'draft' | 'registration_open' | 'registration_closed' | 'in_progress' | 'completed' | 'archived';
  startDate?: string;
  endDate?: string;
  registrationOpens?: string;
  registrationCloses?: string;
  eligibility?: { minAge?: number; maxAge?: number; notes?: string };
}
export interface StateDto { _id: string; code: string; name: string }
export interface DistrictDto { _id: string; code: string; name: string; stateId: string }
export interface HubDto { _id: string; code: string; name: string; stateId: string; districtIds: string[] }
export interface VenueDto { _id: string; name: string; city?: string }
export interface FranchiseDto {
  _id: string;
  code: string;
  name: string;
  region?: string;
  hubId?: string;
  status?: string;
  logoUrl?: string;
}

export type GeoResolveDto =
  | { status: 'mapped'; districtId: string; hubId?: string; franchiseId?: string; [k: string]: unknown }
  | { status: 'allocation_pending'; districtId: string; reason: string };

export type FixtureStage = 'league' | 'qualifier' | 'eliminator' | 'semi_final' | 'final' | 'consolation';
export interface FixtureDto {
  _id: string;
  seasonId: string;
  matchNo: number;
  stage: FixtureStage;
  teamAId: string;
  teamBId: string;
  venueId: string;
  startTime: string;
  status: string;
  result?: { summary?: string; winnerId?: string; [k: string]: unknown };
  score?: { teamA?: string; teamB?: string; [k: string]: unknown };
  [k: string]: unknown;
}
export interface PointsRowDto {
  franchiseId: string;
  played?: number;
  won?: number;
  lost?: number;
  points?: number;
  nrr?: number;
  [k: string]: unknown;
}

export interface NewsDto {
  _id: string;
  slug: string;
  title: string;
  summary?: string;
  body?: string;
  category?: string;
  publishedAt?: string;
  createdAt?: string;
  coverUrl?: string;
  [k: string]: unknown;
}
export interface PartnerDto {
  _id: string;
  name: string;
  tier: string;
  logoUrl?: string;
  website?: string;
  displayOrder?: number;
}
export interface SponsorshipPackageDto {
  _id: string;
  code: string;
  name: string;
  pricePaise: number;
  summary?: string;
  inventory?: { item: string; quantity: number; platform?: string }[];
}
export interface PolicyDto { key: string; title: string; body: string; version?: number | string; effectiveFrom?: string }

export interface KitProductDto {
  _id: string;
  sku: string;
  name: string;
  pricePaise: number;
  gstRatePercent: number;
  inclusions: string[];
  /** Public API exposes `inStock`; `stock` counts are admin-only. */
  kitVariants: { size: string; inStock?: boolean; stock?: number }[];
  fulfilment: { delivery: boolean; collection: boolean; dispatchSlaDays?: number };
  eligibleCategories: string[];
}

export interface AuthUserDto {
  _id: string;
  name?: string | null;
  mobile?: string | null;
  email?: string | null;
  roles: string[];
  franchiseIds?: string[];
  brandIds?: string[];
}
export interface AuthResultDto { token: string; user: AuthUserDto; isNewUser?: boolean }
export interface OtpRequestDto { sent: boolean; expiresInSeconds: number; devOtp?: string }

export interface RegistrationStatusDto {
  application: string;
  payment: string;
  kit: string;
  sporting: string;
  season: string;
}
export interface RegistrationDto {
  _id: string;
  seasonId: string;
  category: 'player' | 'fan' | 'supporter' | 'community';
  profile: { fullName: string; dateOfBirth?: string; email?: string };
  location: { stateId: string; districtId: string; city: string; pincode: string };
  player?: { playingRole: string; battingStyle: string; bowlingStyle: string };
  allocation?: { franchiseId?: string; hubId?: string; status?: string; [k: string]: unknown };
  status: RegistrationStatusDto;
  createdAt?: string;
  submittedAt?: string;
  [k: string]: unknown;
}
export interface OrderDto {
  _id: string;
  orderNo: string;
  amountPaise: number;
  currency: string;
  paymentStatus: string;
  [k: string]: unknown;
}
export interface CheckoutDto {
  order: OrderDto;
  checkout: { gateway: string; keyId: string; gatewayOrderId: string; amount: number; currency: string; description?: string };
  note?: string;
}
