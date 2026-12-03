import { z } from 'zod'

// Same rules as the backend's RegisterRequest.password and ResetPasswordRequest.newPassword

// The backend hashes with bcrypt, which only uses the first 72 bytes; é or emoji take 2–4
const utf8Length = (value: string) => new TextEncoder().encode(value).length

// Never trimmed: spaces can be part of a password
export const newPasswordSchema = z
  .string()
  .min(8, 'Use at least 8 characters')
  .max(72, 'Use 72 characters or fewer')
  .regex(/[A-Za-z]/, 'Include at least one letter')
  .regex(/[0-9]/, 'Include at least one number')
  .refine((value) => utf8Length(value) <= 72, {
    error: 'Too long: some characters count double. Use a shorter password.',
  })

// Only "required" here; each form checks that it matches
export const confirmPasswordSchema = z.string().min(1, 'Confirm your password')
