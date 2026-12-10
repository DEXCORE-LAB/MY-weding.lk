import type { Role } from '../../../types/role'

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

// Same body for couple and vendor; the role comes from the URL
export type RegisterRequest = {
  email: string
  password: string
  fullName: string
  // Leave it out when empty, the backend rejects ""
  phone?: string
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

// token comes from the verification email; 204 also when already verified (SMW-51)
export type VerifyEmailRequest = {
  token: string
}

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
}
