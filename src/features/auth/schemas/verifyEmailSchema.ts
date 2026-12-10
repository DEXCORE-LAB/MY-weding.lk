import { z } from 'zod'

// Matches the backend VerifyEmailRequest.code: exactly 6 ASCII digits (SMW-93).
// CodeInput already strips anything else, so only the length can be wrong here
export const verifyCodeSchema = z.object({
  code: z.string().regex(/^[0-9]{6}$/, 'Enter the 6-digit code'),
})

export type VerifyCodeFormValues = z.infer<typeof verifyCodeSchema>

// Only when we don't know the email (new tab, storage cleared); same rules as Register
export const verifyEmailAddressSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'Enter your email')
    .max(255, 'Use 255 characters or fewer')
    .pipe(z.email('Enter a valid email address')),
})

export type VerifyEmailAddressFormValues = z.infer<typeof verifyEmailAddressSchema>
