import type { Role } from '../../../types/role'
import type { District } from '../../../constants/districts'

// Matches the backend auth DTOs (SMW-52)

export type LoginRequest = {
  email: string
  password: string
}

// No emailVerified here, the backend leaves it out of the login response
export type LoggedInUser = {
  id: number
  email: string
  role: Role
  fullName: string
}

export type LoginResponse = {
  accessToken: string
  expiresIn: number
  user: LoggedInUser
}

// Roles you can sign up as (admins are seeded); set by /register/couple or /register/vendor
export type AccountType = Extract<Role, 'COUPLE' | 'VENDOR'>

// Couple sign-up (SMW-94). Confirm-password stays in the form, the backend doesn't take it
export type CoupleRegisterRequest = {
  email: string
  password: string
  brideName: string
  groomName: string
  // Sri Lankan mobile; we send +94 and 9 digits, the backend stores the same
  phone: string
  // The backend rejects false or a missing value
  acceptedTerms: true
}

// Vendor step 1 (couples use CoupleRegisterRequest since SMW-94)
export type RegisterRequest = {
  email: string
  password: string
  fullName: string
  // Leave it out when empty, the backend rejects ""
  phone?: string
  // Sent by the vendor form (SMW-95). The vendor endpoint ignores it for now
  acceptTerms?: boolean
}

// The backend answers 204 whether or not the account exists (SMW-50)
export type ForgotPasswordRequest = {
  email: string
}

// token comes from the email link; 204 logs the user out everywhere (SMW-50)
export type ResetPasswordRequest = {
  token: string
  newPassword: string
}

// The email the code went to + the 6-digit code (a string: leading zeros count) (SMW-93)
export type VerifyEmailRequest = {
  email: string
  code: string
}

// 200 from /auth/verify-email for a vendor only; expiresIn is in seconds.
// The token goes to POST /vendor-applications as X-Vendor-Application-Token (SMW-97)
export type VerifyEmailResponse = {
  applicationToken: string
  expiresIn: number
}

// Public, so it's the email, not the session. Always 204 (also for unknown emails)
export type ResendVerificationRequest = {
  email: string
}

// Proposed SMS contract (SMW-94, backend not built): keyed by the account email; the backend
// texts the phone stored on the account, never a number sent by the client
export type SendPhoneCodeRequest = {
  email: string
}

export type VerifyPhoneRequest = {
  email: string
  code: string
}

// Where a vendor is in sign-up (SMW-90); null for couples and admins
export type VendorAccountStatus =
  | 'EMAIL_NOT_VERIFIED'
  | 'APPLICATION_NOT_SUBMITTED'
  | 'PENDING_REVIEW'
  | 'APPROVED'
  | 'REJECTED'

// From /auth/me and both register endpoints
export type UserResponse = {
  id: number
  email: string
  role: Role
  fullName: string
  phone: string | null
  status: 'ACTIVE' | 'DISABLED'
  emailVerified: boolean
  createdAt: string
  vendorStatus: VendorAccountStatus | null
  // SMW-94: couples only; null for older couples and everyone else. fullName is "Bride & Groom"
  brideName: string | null
  groomName: string | null
}

// The "data" part of POST /vendor-applications (SMW-96/97). Leave optional fields out when empty
export type VendorApplicationRequest = {
  businessName: string
  phone: string
  // Code from GET /categories, e.g. PHOTOGRAPHER
  category: string
  district: District
  description?: string
  // https:// only
  socialLink?: string
}

// 201 from POST /vendor-applications
export type VendorApplicationResponse = {
  applicationId: number
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
}
