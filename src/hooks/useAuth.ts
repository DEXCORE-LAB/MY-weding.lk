import { useContext } from 'react'
import { AuthContext } from '../app/providers/AuthContext'

// Current session: { status, user, accessToken, login, logout, refreshUser }
export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be used inside AuthProvider')
  return auth
}
