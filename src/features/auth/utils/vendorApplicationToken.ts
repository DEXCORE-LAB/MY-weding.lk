// The one-time vendor application token from /auth/verify-email (SMW-90/93).
// Agreed exception to "no tokens in storage": it's not a session token, it only allows
// one POST /vendor-applications, expires in 60 min and is single-use. sessionStorage
// keeps it through a refresh of the step-2 page (SMW-97 clears it after submitting)
const STORAGE_KEY = 'smw-vendor-application'

export type VendorApplicationToken = {
  token: string
  // ms timestamp, worked out from expiresIn when we got it
  expiresAt: number
}

function isVendorApplicationToken(value: unknown): value is VendorApplicationToken {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Partial<VendorApplicationToken>
  return (
    typeof v.token === 'string' &&
    v.token !== '' &&
    typeof v.expiresAt === 'number' &&
    Number.isFinite(v.expiresAt)
  )
}

export function saveVendorApplicationToken(token: string, expiresInSeconds: number) {
  const value: VendorApplicationToken = { token, expiresAt: Date.now() + expiresInSeconds * 1000 }
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  } catch {
    // Storage blocked: step 2 will ask the vendor to register again
  }
}

export function clearVendorApplicationToken() {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing to do
  }
}

// null if missing, broken or expired (an expired one is removed)
export function getVendorApplicationToken(): VendorApplicationToken | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const value: unknown = JSON.parse(raw)
    if (!isVendorApplicationToken(value) || value.expiresAt <= Date.now()) {
      clearVendorApplicationToken()
      return null
    }
    return value
  } catch {
    return null
  }
}
