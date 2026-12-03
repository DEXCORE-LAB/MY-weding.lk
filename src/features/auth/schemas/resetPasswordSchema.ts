import { z } from 'zod'
import { confirmPasswordSchema, newPasswordSchema } from './passwordSchema'

// Field is newPassword to match the backend ResetPasswordRequest (SMW-50)
export const resetPasswordSchema = z
  .object({
    newPassword: newPasswordSchema,
    confirmPassword: confirmPasswordSchema,
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    error: 'Passwords do not match',
  })

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>
