import { z } from 'zod';

const phone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s\-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, ''))
  .refine((v) => /^[6-9]\d{9}$/.test(v), 'Enter a valid 10-digit mobile number');
const text = (max: number) => z.string().trim().min(1).max(max);
const optText = (max: number) => z.string().trim().max(max).optional().default('');

const base = {
  name: text(80),
  email: z.string().trim().toLowerCase().email().max(100),
  phone,
  consent: z.literal(true),
};

export const enquirySchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('franchise'), ...base, company: optText(200), preferredState: text(40), franchise: text(80), note: optText(500) }).strict(),
  z
    .object({
      type: z.literal('sponsor'), ...base,
      brand: text(255), designation: text(255), category: text(255), interest: text(120),
      budget: optText(255), website: optText(255), objectives: text(500), message: optText(1000),
    })
    .strict(),
  z.object({ type: z.literal('contact'), ...base, category: text(120), organization: optText(255), subject: text(255), message: optText(1000) }).strict(),
]);
export type EnquiryInput = z.infer<typeof enquirySchema>;

export const statuses = ['NEW', 'CONTACTED', 'QUALIFIED', 'CLOSED'] as const;
export const listQuerySchema = z.object({
  type: z.enum(['franchise', 'sponsor', 'contact']).optional(),
  status: z.enum(statuses).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
export const patchEnquirySchema = z
  .object({ status: z.enum(statuses).optional(), assignedTo: z.string().trim().max(80).optional(), note: z.string().trim().min(1).max(1000).optional() })
  .refine((v) => Object.keys(v).length > 0, 'Nothing to update');
