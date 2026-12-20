import type { AccountType } from '../types/auth'

// Who is waiting to enter their email code (SMW-93). sessionStorage: survives a
// refresh, stays in this tab, keeps the email out of the URL
const STORAGE_KEY = 'smw-pending-verification'

// Backend: app.auth.email-verification-resend-cooldown (60 s) and -code-expiration (10 min)
export const RESEND_COOLDOWN_SECONDS = 60
export const CODE_EXPIRY_MINUTES = 10

export type PendingVerification = {
  email: string
  // null = unknown (login's EMAIL_NOT_VERIFIED doesn't say the role, SMW-94)
  accountType: AccountType | null
  // ms timestamp; the resend button stays disabled until then
  resendAvailableAt: number
  // ms timestamp of the newest code the backend sent (SMW-94). Missing when we only know of
  // a 429, or in entries saved before it existed: the page then hides the expiry timer
  codeSentAt?: number
}

function isPendingVerification(value: unknown): value is PendingVerification {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Partial<PendingVerification>
  return (
    typeof v.email === 'string' &&
    v.email !== '' &&
    (v.accountType === 'COUPLE' || v.accountType === 'VENDOR' || v.accountType === null) &&
    typeof v.resendAvailableAt === 'number' &&
    Number.isFinite(v.resendAvailableAt) &&
    (v.codeSentAt === undefined ||
      (typeof v.codeSentAt === 'number' && Number.isFinite(v.codeSentAt)))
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

// Right after register (or a resend): the backend just sent a code, so the cooldown and the
// code's expiry start now. waitSeconds: a 429's Retry-After instead (banner, SMW-93 step 6),
// with codeSent false: no new code went out, so an earlier send time for this email is kept
export function savePendingVerification(
  email: string,
  accountType: AccountType | null,
  waitSeconds = RESEND_COOLDOWN_SECONDS,
  codeSent = true,
) {
  const now = Date.now()
  const previous = getPendingVerification()
  const codeSentAt = codeSent ? now : previous?.email === email ? previous.codeSentAt : undefined
  write({ email, accountType, resendAvailableAt: now + waitSeconds * 1000, codeSentAt })
}

// After a successful resend: new code, new cooldown. Only for the stored email
export function markCodeSent(email: string) {
  const pending = getPendingVerification()
  if (pending?.email === email) {
    const now = Date.now()
    write({ ...pending, resendAvailableAt: now + RESEND_COOLDOWN_SECONDS * 1000, codeSentAt: now })
  }
}

// After a 429 (cooldown from Retry-After; the send time stays). Only for the stored email,
// so a resend for someone else never moves this countdown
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
