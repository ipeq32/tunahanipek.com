import { z } from 'zod';
import { addressDataSchema } from '@/lib/address/types';
import { normalizeEmail } from '@/lib/auth/normalize-email';

export const registerSchema = z
  .object({
    email: z.string().trim().email().transform(normalizeEmail),
    password: z.string().min(6),
    passwordConfirm: z.string().min(6),
    name: z.string().min(3),
    phone: z.string().min(10),
    addressData: addressDataSchema,
    website: z.string().url().optional().or(z.literal('')),
    image: z.string().url().optional().or(z.literal('')),
    bio: z.string().min(10).optional().or(z.literal('')),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: 'Passwords do not match',
    path: ['passwordConfirm'],
  });

export type RegisterInput = z.infer<typeof registerSchema>;
