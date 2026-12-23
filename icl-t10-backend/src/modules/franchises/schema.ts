import { z } from 'zod';

export const franchiseStatuses = ['ONBOARDING', 'PENDING_APPROVAL', 'ACTIVE'] as const;
export const checklistKeys = ['qualified', 'documents', 'agreement', 'payment'] as const;
export const docKinds = ['compliance', 'agreement', 'payment'] as const;

export const createSchema = z.object({ enquiryId: z.string().length(24) });
export const listSchema = z.object({
  status: z.enum(franchiseStatuses).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
const phone = z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number');
export const patchSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    state: z.string().trim().min(2).max(40).optional(),
    owner: z.object({ name: z.string().trim().min(2).max(80), email: z.string().trim().toLowerCase().email().max(100), phone }).partial().optional(),
    checklist: z.object({ qualified: z.boolean(), documents: z.boolean(), agreement: z.boolean(), payment: z.boolean() }).partial().optional(),
    note: z.string().trim().min(1).max(1000).optional(),
  })
  .refine((v) => Object.keys(v).length > 0, 'Nothing to update');
export const docQuerySchema = z.object({ kind: z.enum(docKinds) });
