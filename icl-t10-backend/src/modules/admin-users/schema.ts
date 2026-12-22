import { z } from 'zod';

export const adminTypes = ['player_ops', 'franchise', 'sponsorship', 'auction', 'tournament', 'media', 'finance', 'support'] as const;

export const loginSchema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) });
export const mfaSchema = z.object({ mfaToken: z.string().min(10), code: z.string().regex(/^\d{6}$/) });
export const createAdminSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  name: z.string().trim().min(2).max(80),
  password: z.string().min(12).max(128),
  adminType: z.enum(adminTypes),
});
export const patchAdminSchema = z.object({ disabled: z.boolean().optional(), adminType: z.enum(adminTypes).optional() }).refine((v) => Object.keys(v).length > 0);
