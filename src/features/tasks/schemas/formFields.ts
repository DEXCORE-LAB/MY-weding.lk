import { z } from 'zod'

// Field rules shared by the task and budget schemas. Inputs are strings (what the form
// holds); outputs are what the API expects

// Same limits as the backend @Digits(integer = 10, fraction = 2)
const MONEY_PATTERN = /^\d{1,10}(\.\d{1,2})?$/
const MONEY_MESSAGE = 'Enter an amount in LKR, e.g. 25000 or 25000.50'

// Commas are fine while typing ("25,000")
const moneyText = z
  .string()
  .trim()
  .transform((value) => value.replace(/,/g, ''))

// Empty = null
export const optionalMoney = moneyText
  .refine((value) => value === '' || MONEY_PATTERN.test(value), MONEY_MESSAGE)
  .transform((value) => (value === '' ? null : Number(value)))

// 0 or more
export function requiredMoney(requiredMessage: string) {
  return moneyText
    .refine((value) => value !== '', requiredMessage)
    .refine((value) => value === '' || MONEY_PATTERN.test(value), MONEY_MESSAGE)
    .transform(Number)
}

// More than 0, like the expense amount
export function positiveMoney(requiredMessage: string) {
  return requiredMoney(requiredMessage).refine((value) => value > 0, 'Enter an amount above 0')
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

// Rejects things like 2027-02-30
function isRealDate(value: string) {
  if (!DATE_PATTERN.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

// yyyy-mm-dd from <input type="date">; empty = null. Future dates are fine
export const optionalDate = z
  .string()
  .refine((value) => value === '' || isRealDate(value), 'Enter a valid date')
  .transform((value) => (value === '' ? null : value))

// Select values are strings; '' = nothing chosen
export const optionalId = z.string().transform((value) => (value === '' ? null : Number(value)))

export function requiredId(message: string) {
  return z
    .string()
    .refine((value) => value !== '', message)
    .transform(Number)
}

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
