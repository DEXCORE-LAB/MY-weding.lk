import type { AccountType } from '../types/auth'

// Who is waiting to enter their email code (SMW-93). sessionStorage: survives a
// refresh, stays in this tab, keeps the email out of the URL
const STORAGE_KEY = 'smw-pending-verification'

// Backend: app.auth.email-verification-resend-cooldown (60 s) and -code-expiration (10 min)
export const RESEND_COOLDOWN_SECONDS = 60
export const CODE_EXPIRY_MINUTES = 10

export type PendingVerification = {
  email: string
  accountType: AccountType
  // ms timestamp; the resend button stays disabled until then
  resendAvailableAt: number
}

function isPendingVerification(value: unknown): value is PendingVerification {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Partial<PendingVerification>
  return (
    typeof v.email === 'string' &&
    v.email !== '' &&
    (v.accountType === 'COUPLE' || v.accountType === 'VENDOR') &&
    typeof v.resendAvailableAt === 'number' &&
    Number.isFinite(v.resendAvailableAt)
  )
}

export function getPendingVerification(): PendingVerification | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const value: unknown = JSON.parse(raw)
    return isPendingVerification(value) ? value : null
  } catch {
    // Storage blocked or broken JSON: same as nothing saved
    return null
  }
}

function write(value: PendingVerification) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  } catch {
    // Storage blocked (e.g. some private modes): the page still works until a refresh
  }
}

// Right after register (or a resend): the backend just sent a code, so the cooldown starts
// now. waitSeconds: a 429's Retry-After instead (banner, SMW-93 step 6)
export function savePendingVerification(
  email: string,
  accountType: AccountType,
  waitSeconds = RESEND_COOLDOWN_SECONDS,
) {
  write({ email, accountType, resendAvailableAt: Date.now() + waitSeconds * 1000 })
}

// After a resend (cooldown from now) or a 429 (cooldown from Retry-After). Only for the
// stored email, so a resend for someone else never moves this countdown
export function setResendAvailableIn(email: string, seconds: number) {
  const pending = getPendingVerification()
  if (pending?.email === email) {
    write({ ...pending, resendAvailableAt: Date.now() + seconds * 1000 })
  }
}

export function clearPendingVerification() {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing to do
  }
}
