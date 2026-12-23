import { z } from 'zod';

export const stages = ['QUALIFYING', 'PROPOSAL', 'AWAITING_APPROVAL', 'CONTRACT', 'INVOICED', 'ACTIVE', 'LOST'] as const;
export const createSchema = z.object({ enquiryId: z.string().length(24) });
export const listSchema = z.object({
  stage: z.enum(stages).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
const phone = z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number');
export const patchSchema = z
  .object({
    brand: z.string().trim().min(2).max(120).optional(),
    contact: z.object({ name: z.string().trim().min(2).max(80), email: z.string().trim().toLowerCase().email().max(100), phone }).partial().optional(),
    qualification: z
      .object({ category: z.string().trim().min(2).max(120), budget: z.number().min(0).max(1e10), conflictChecked: z.boolean(), conflictNote: z.string().trim().max(500) })
      .partial().optional(),
    note: z.string().trim().min(1).max(1000).optional(),
  })
  .refine((v) => Object.keys(v).length > 0, 'Nothing to update');
export const proposalSchema = z.object({
  items: z.array(z.object({ item: z.string().trim().min(2).max(120), qty: z.number().int().min(1).max(1000), amount: z.number().min(1).max(1e10) })).min(1).max(20),
  validUntil: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date like 2027-01-31'),
});
export const paymentSchema = z.object({
  amount: z.number().positive().max(1e10),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date like 2027-01-31'),
  reference: z.string().trim().min(2).max(80),
});
export const lostSchema = z.object({ reason: z.string().trim().min(3).max(500) });
