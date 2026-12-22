import { z } from 'zod';

const identifier = z
  .string()
  .trim()
  .toLowerCase()
  .refine((v) => /^\d{10}$/.test(v) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Enter a valid email or 10-digit mobile number');

export const otpRequestSchema = z.object({
  identifier,
  role: z.enum(['player', 'sponsor', 'fan']).default('fan'),
});
export const otpVerifySchema = z.object({ identifier, code: z.string().regex(/^\d{6}$/) });
