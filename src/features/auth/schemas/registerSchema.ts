import { z } from 'zod'

// Rules match the backend RegisterRequest (SMW-52)

// The backend hashes with bcrypt, which only uses the first 72 bytes; é or emoji take 2–4
const utf8Length = (value: string) => new TextEncoder().encode(value).length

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
  // Never trimmed: spaces can be part of a password
  password: z
    .string()
    .min(8, 'Use at least 8 characters')
    .max(72, 'Use 72 characters or fewer')
    .regex(/[A-Za-z]/, 'Include at least one letter')
    .regex(/[0-9]/, 'Include at least one number')
    .refine((value) => utf8Length(value) <= 72, {
      error: 'Too long: some characters count double. Use a shorter password.',
    }),
  confirmPassword: z.string().min(1, 'Confirm your password'),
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
