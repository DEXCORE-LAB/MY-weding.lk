import { z } from 'zod'

export const loginSchema = z.object({
  // Trim + lowercase first, then check the format
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'Enter your email')
    .pipe(z.email('Enter a valid email address')),
  // Never trimmed: spaces can be part of a password
  password: z.string().min(1, 'Enter your password'),
})

export type LoginFormValues = z.infer<typeof loginSchema>
