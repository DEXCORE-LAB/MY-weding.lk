import type { Role } from './role'

// The logged-in user kept in the session (same fields as the login response user)
export type AuthUser = {
  id: number
  email: string
  role: Role
  fullName: string
}

// loading = still checking the refresh cookie on app start
export type AuthStatus = 'loading' | 'authenticated' | 'anonymous'

// Body of POST /auth/refresh; expiresIn is in seconds
export type AccessTokenResponse = {
  accessToken: string
  expiresIn: number
}
