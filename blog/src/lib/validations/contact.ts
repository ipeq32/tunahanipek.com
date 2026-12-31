import { z } from 'zod';

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().email().max(254),
  message: z.string().trim().min(10).max(5000),
  /** Ziyaretçiye görünmeyen tuzak alan; dolu gelirse gönderen bottur. */
  referenceCode: z.string().max(200).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
