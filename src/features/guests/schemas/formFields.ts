import { z } from 'zod'
import { GUEST_SIDES } from '../constants/guestOptions'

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

// Backend: 9 to 15 digits, optional leading +. Spaces and dashes are removed first
export const optionalPhone = z
  .string()
  .transform((value) => value.replace(/[\s-]/g, ''))
  .refine(
    (value) => value === '' || /^\+?\d{9,15}$/.test(value),
    'Enter 9 to 15 digits, with an optional + at the start',
  )
  .transform((value) => (value === '' ? null : value))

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
