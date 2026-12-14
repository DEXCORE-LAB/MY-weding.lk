import { z } from 'zod'

// Field rules shared by the task and budget schemas. Inputs are strings (what the form
// holds); outputs are what the API expects

// Digits, or digits with thousands commas ("25000" or "25,000"), and up to 2 decimals.
// Stray commas like "1,,000" or ",500" don't match, so a typo is never read as a number
const MONEY_PATTERN = /^(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/
const MONEY_MESSAGE = 'Enter an amount in LKR, e.g. 25000 or 25000.50'

// Backend @Digits(integer = 10, fraction = 2)
const MAX_WHOLE_DIGITS = 10
const TOO_LARGE_MESSAGE = 'Enter an amount up to 9,999,999,999.99'

function moneyProblem(value: string) {
  if (!MONEY_PATTERN.test(value)) return MONEY_MESSAGE
  // Commas only come off after the pattern passed; leading zeros don't count
  const whole = value.replace(/,/g, '').split('.')[0].replace(/^0+(?=\d)/, '')
  return whole.length > MAX_WHOLE_DIGITS ? TOO_LARGE_MESSAGE : null
}

function toAmount(value: string) {
  return Number(value.replace(/,/g, ''))
}

// One check, so a field never shows two money errors at once; '' is left to the caller
const moneyText = z
  .string()
  .trim()
  .superRefine((value, ctx) => {
    const problem = value === '' ? null : moneyProblem(value)
    if (problem) ctx.addIssue({ code: 'custom', message: problem })
  })

// Empty = null
export const optionalMoney = moneyText.transform((value) =>
  value === '' ? null : toAmount(value),
)

// 0 or more
export function requiredMoney(requiredMessage: string) {
  return moneyText.refine((value) => value !== '', requiredMessage).transform(toAmount)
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
