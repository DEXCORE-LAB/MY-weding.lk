import { createContext } from 'react'
import type { AuthStatus, AuthUser } from '../../types/auth'
import type { LoginRequest } from '../../features/auth/types/auth'

export type AuthContextValue = {
  status: AuthStatus
  user: AuthUser | null
  accessToken: string | null
  // Throws the axios error on a failed login, so the form can show it
  login: (credentials: LoginRequest) => Promise<AuthUser>
  // Always ends logged out, even if the request fails
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
