import type { Role } from '../../../types/role'
import type { AuthUser } from '../../../types/auth'

// Matches the backend auth DTOs (SMW-52)

export type LoginRequest = {
  email: string
  password: string
}

export type LoginResponse = {
  accessToken: string
  expiresIn: number
  user: AuthUser
}

// Same body for couple and vendor; the role comes from the URL
export type RegisterRequest = {
  email: string
  password: string
  fullName: string
  // Leave it out when empty, the backend rejects ""
  phone?: string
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
