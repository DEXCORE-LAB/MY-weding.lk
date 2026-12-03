import { z } from 'zod'
import { confirmPasswordSchema, newPasswordSchema } from './passwordSchema'

// Rules match the backend RegisterRequest (SMW-52)

const fields = z.object({
  accountType: z.enum(['COUPLE', 'VENDOR'], { error: 'Choose an account type' }),
  fullName: z
    .string()
    .trim()
    .min(1, 'Enter your full name')
    .max(100, 'Use 100 characters or fewer'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'Enter your email')
    .max(255, 'Use 255 characters or fewer')
    .pipe(z.email('Enter a valid email address')),
  // Optional; spaces and dashes are removed, so "077 123 4567" works
  phone: z
    .string()
    .transform((value) => value.replace(/[\s-]/g, ''))
    .refine((value) => value === '' || /^\+?[0-9]{9,15}$/.test(value), {
      error: 'Enter 9–15 digits, optionally starting with +',
    }),
  password: newPasswordSchema,
  confirmPassword: confirmPasswordSchema,
})

export const registerSchema = fields.refine((data) => data.password === data.confirmPassword, {
  path: ['confirmPassword'],
  error: 'Passwords do not match',
  // Still check while other fields (e.g. phone) have errors
  when: (payload) =>
    fields.pick({ password: true, confirmPassword: true }).safeParse(payload.value).success,
})

export type RegisterFormInput = z.input<typeof registerSchema>
export type RegisterFormValues = z.output<typeof registerSchema>
export type AccountType = RegisterFormValues['accountType']
