import type { AccountType } from '../types/auth'

// Who is waiting to enter their email code (SMW-93). sessionStorage: survives a
// refresh, stays in this tab, keeps the email out of the URL
const STORAGE_KEY = 'smw-pending-verification'

// Backend: app.auth.email-verification-resend-cooldown (60 s) and -code-expiration (10 min)
export const RESEND_COOLDOWN_SECONDS = 60
export const CODE_EXPIRY_MINUTES = 10

// SMS code state (SMW-94). Present only once a send was answered (sent, or a 429)
export type SmsCodeState = {
  resendAvailableAt: number
  // Missing after a 429 with no send known in this tab: no expiry timer
  codeSentAt?: number
}

export type PendingVerification = {
  email: string
  // null = unknown (login's EMAIL_NOT_VERIFIED doesn't say the role, SMW-94)
  accountType: AccountType | null
  // ms timestamp; the resend button stays disabled until then
  resendAvailableAt: number
  // ms timestamp of the newest code the backend sent (SMW-94). Missing when we only know of
  // a 429, or in entries saved before it existed: the page then hides the expiry timer
  codeSentAt?: number
  // +947XXXXXXXX from the couple sign-up form (SMW-94); missing = no SMS option
  phone?: string
  sms?: SmsCodeState
}

const PHONE_PATTERN = /^\+947\d{8}$/

function isTimestamp(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isSmsCodeState(value: unknown): value is SmsCodeState {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Partial<SmsCodeState>
  return isTimestamp(v.resendAvailableAt) && (v.codeSentAt === undefined || isTimestamp(v.codeSentAt))
}

function isPendingVerification(value: unknown): value is PendingVerification {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Partial<PendingVerification>
  return (
    typeof v.email === 'string' &&
    v.email !== '' &&
    (v.accountType === 'COUPLE' || v.accountType === 'VENDOR' || v.accountType === null) &&
    isTimestamp(v.resendAvailableAt) &&
    (v.codeSentAt === undefined || isTimestamp(v.codeSentAt)) &&
    (v.phone === undefined || (typeof v.phone === 'string' && PHONE_PATTERN.test(v.phone))) &&
    (v.sms === undefined || isSmsCodeState(v.sms))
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

// After a 429 (RESEND_COOLDOWN or RATE_LIMIT_EXCEEDED, SMW-106): keep whichever wait ends later
function laterOf(waitEnd: number, stored: number | undefined) {
  return stored !== undefined && stored > waitEnd ? stored : waitEnd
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
// with codeSent false: no new code went out, so an earlier send time for this email is kept.
// phone: couple sign-up only (SMW-94); for the same email an earlier phone + SMS state is kept
export function savePendingVerification(
  email: string,
  accountType: AccountType | null,
  waitSeconds = RESEND_COOLDOWN_SECONDS,
  codeSent = true,
  phone?: string,
) {
  const now = Date.now()
  const previous = getPendingVerification()
  const same = previous?.email === email ? previous : null
  const codeSentAt = codeSent ? now : same?.codeSentAt
  // Safeguard: only a valid number is stored, else no SMS option
  const storedPhone = phone !== undefined && PHONE_PATTERN.test(phone) ? phone : same?.phone
  // A different phone makes the old SMS countdown meaningless
  const sms = storedPhone !== undefined && storedPhone === same?.phone ? same.sms : undefined
  const waitEnd = now + waitSeconds * 1000
  write({
    email,
    accountType,
    // A real send starts a fresh 60 s; a 429 never shortens a longer known wait (SMW-106)
    resendAvailableAt: codeSent ? waitEnd : laterOf(waitEnd, same?.resendAvailableAt),
    codeSentAt,
    phone: storedPhone,
    sms,
  })
}

// After a successful resend: new code, new cooldown. Only for the stored email
export function markCodeSent(email: string) {
  const pending = getPendingVerification()
  if (pending?.email === email) {
    const now = Date.now()
    write({ ...pending, resendAvailableAt: now + RESEND_COOLDOWN_SECONDS * 1000, codeSentAt: now })
  }
}

// After a 429 (cooldown from Retry-After; the send time stays, a longer stored wait wins).
// Only for the stored email, so a resend for someone else never moves this countdown
export function setResendAvailableIn(email: string, seconds: number) {
  const pending = getPendingVerification()
  if (pending?.email === email) {
    write({
      ...pending,
      resendAvailableAt: laterOf(Date.now() + seconds * 1000, pending.resendAvailableAt),
    })
  }
}

// After a successful SMS send (SMW-94): new code, new cooldown. Only for the stored email
export function markSmsCodeSent(email: string) {
  const pending = getPendingVerification()
  if (pending?.email === email) {
    const now = Date.now()
    write({
      ...pending,
      sms: { resendAvailableAt: now + RESEND_COOLDOWN_SECONDS * 1000, codeSentAt: now },
    })
  }
}

// After an SMS 429: cooldown from Retry-After, the send time stays. Only for the stored email
export function setSmsResendAvailableIn(email: string, seconds: number) {
  const pending = getPendingVerification()
  if (pending?.email === email) {
    write({
      ...pending,
      sms: { ...pending.sms, resendAvailableAt: Date.now() + seconds * 1000 },
    })
  }
}

export function clearPendingVerification() {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing to do
  }
}
