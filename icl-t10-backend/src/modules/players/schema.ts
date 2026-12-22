import { z } from 'zod';
import { PLAYER_STATUSES } from './status.js';

const text = (max: number) => z.string().trim().min(1).max(max);
const phone = z.string().trim().transform((v) => v.replace(/[\s\-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, '')).refine((v) => /^[6-9]\d{9}$/.test(v), 'Enter a valid 10-digit mobile number');
const url = z.string().trim().url().max(300).refine((u) => /^https?:\/\//i.test(u), 'Must be http(s)');

const common = {
  fullName: text(80),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((d) => !Number.isNaN(Date.parse(d)) && new Date(d) < new Date(), 'Invalid date of birth'),
  email: z.string().trim().toLowerCase().email().max(100),
  phone,
  state: z.enum(['Telangana', 'Andhra Pradesh']),
  district: text(60),
  playingRole: z.enum(['batter', 'bowler', 'all-rounder', 'wicketkeeper']),
  battingStyle: z.enum(['right-hand', 'left-hand']),
  bowlingStyle: z.string().trim().max(60).optional(),
  experience: z.string().trim().max(1000).optional(),
};
const influencerOnly = { platform: z.enum(['youtube', 'instagram']), profileUrl: url, followers: z.number().int().min(0).max(1_000_000_000) };
const civilianOnly = { videoLinks: z.array(url).max(3).optional() };

// Complete profile, enforced at submit time.
export const influencerProfile = z.object({ ...common, ...influencerOnly }).strict();
export const civilianProfile = z.object({ ...common, ...civilianOnly }).strict();
// Drafts may be partial but must not carry unknown fields.
export const influencerDraft = influencerProfile.partial();
export const civilianDraft = civilianProfile.partial();

export const draftSchema = z.discriminatedUnion('pathway', [
  z.object({ pathway: z.literal('influencer'), profile: influencerDraft }),
  z.object({ pathway: z.literal('civilian'), profile: civilianDraft }),
]);

export const docKinds = ['followerProof', 'idProof', 'photo', 'other'] as const;
export const docQuerySchema = z.object({ kind: z.enum(docKinds) });
export const submitSchema = z.object({ consent: z.literal(true) });

export const adminListSchema = z.object({
  status: z.enum(PLAYER_STATUSES).optional(),
  pathway: z.enum(['influencer', 'civilian']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
export const statusChangeSchema = z.object({ to: z.enum(PLAYER_STATUSES), reason: z.string().trim().min(1).max(500).optional() });
