// Guest and household phones (SMW-152). The form shows a fixed +94 and holds the 9 digits after it;
// the API gets the full number, e.g. +94771234567

const LOCAL_DIGITS = /^[1-9]\d{8}$/
// As the backend may have it: +94771234567, 94771234567 or 0771234567
const SAVED_SRI_LANKAN = /^(?:\+?94|0)([1-9]\d{8})$/
// 771234567: only mobiles, other 9-digit numbers could be from anywhere
const SAVED_BARE_MOBILE = /^7\d{8}$/

// What the form starts with. A number we don't know as Sri Lankan stays as it was saved
export function toPhoneInput(saved: string | null) {
  if (!saved) return ''
  if (SAVED_BARE_MOBILE.test(saved)) return saved
  return SAVED_SRI_LANKAN.exec(saved)?.[1] ?? saved
}

// True while the field still holds a saved number that isn't, or may not be, Sri Lankan
export function isSavedForeignPhone(value: string, saved: string | null) {
  return saved !== null && value === saved && !SAVED_BARE_MOBILE.test(value)
}

// While typing or pasting: "0771234567" and "+94 77 123 4567" become "771234567".
// Another country code stays, and nothing is cut off, so a wrong number shows an error
// instead of turning into someone else's number
export function cleanPhoneInput(text: string) {
  const compact = text.replace(/[^\d+]/g, '')
  if (/^(?:\+|00)(?!94)/.test(compact)) return compact
  // No Sri Lankan number has 0 or 94 right after the country code
  return compact.replace(/\D/g, '').replace(/^(?:0|94)+/, '')
}

// What the API gets: null when empty, undefined when it's not a number we can save
export function toSavedPhone(value: string, saved: string | null) {
  if (value === '') return null
  if (isSavedForeignPhone(value, saved)) return saved
  return LOCAL_DIGITS.test(value) ? `+94${value}` : undefined
}
