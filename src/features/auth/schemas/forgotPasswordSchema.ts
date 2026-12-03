import { z } from 'zod'

// Matches the backend ForgotPasswordRequest (SMW-50)
export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'Enter your email')
    .max(255, 'Use 255 characters or fewer')
    .pipe(z.email('Enter a valid email address')),
})

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>
