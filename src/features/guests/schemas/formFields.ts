import { z } from 'zod'
import { GUEST_SIDES } from '../constants/guestOptions'
import { PHONE_TEXTS } from '../constants/phoneTexts'
import { toSavedPhone } from '../utils/phone'

// Field rules shared by the guest list schemas. Inputs are strings (what the form holds);
// outputs are what the API expects. Same limits as the backend

function tooLongMessage(max: number) {
  return `Use ${max} characters or fewer`
}

// Trimmed first, like the backend; the trimmed text is what gets sent
export function requiredText(max: number, requiredMessage: string) {
  return z.string().trim().min(1, requiredMessage).max(max, tooLongMessage(max))
}

// Empty = null
export function optionalText(max: number) {
  return z
    .string()
    .trim()
    .max(max, tooLongMessage(max))
    .transform((value) => (value === '' ? null : value))
}

const emailFormat = z.email()

// Empty = null
export const optionalEmail = z
  .string()
  .trim()
  .max(255, tooLongMessage(255))
  .refine((value) => value === '' || emailFormat.safeParse(value).success, 'Enter a valid email address')
  .transform((value) => (value === '' ? null : value))

// Holds the 9 digits after +94 and gives the full number; empty = null. The backend takes any
// 9 to 15 digits, so a foreign number that's already saved can stay
export function optionalPhone(saved: string | null) {
  return z.string().transform((value, ctx) => {
    const phone = toSavedPhone(value, saved)
    if (phone === undefined) {
      ctx.addIssue({ code: 'custom', message: PHONE_TEXTS.invalid })
      return z.NEVER
    }
    return phone
  })
}

// Select value; '' = nothing chosen yet
export const requiredSide = z.string().pipe(z.enum(GUEST_SIDES, 'Choose a side'))

export function requiredId(message: string) {
  return z
    .string()
    .refine((value) => value !== '', message)
    .transform(Number)
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

// Rejects things like 2027-02-30
export function isRealDate(value: string) {
  if (!DATE_PATTERN.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}
