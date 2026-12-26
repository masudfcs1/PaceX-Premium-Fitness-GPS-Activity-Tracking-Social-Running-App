import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your full name'),
    handle: z
      .string()
      .trim()
      .min(3, 'Username must be at least 3 characters')
      .max(24, 'Username is too long')
      .regex(/^[a-zA-Z0-9_]+$/, 'Use letters, numbers, and underscores only'),
    email: z.string().trim().email('Enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});

export const activityEditSchema = z.object({
  title: z.string().trim().min(2, 'Give your activity a title').max(80),
  description: z.string().max(600).optional(),
  visibility: z.enum(['public', 'followers', 'private']),
});

export const createClubSchema = z.object({
  name: z.string().trim().min(3, 'Club name must be at least 3 characters').max(50),
  location: z.string().trim().min(2, 'Enter a city or region').max(50),
  description: z.string().trim().min(10, 'Add a short club description').max(400),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ActivityEditValues = z.infer<typeof activityEditSchema>;
export type CreateClubValues = z.infer<typeof createClubSchema>;
