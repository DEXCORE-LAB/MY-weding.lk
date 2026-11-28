import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { getAccessToken, setAccessToken, subscribeAccessToken } from '../../lib/accessToken'
import { setSessionExpiredHandler } from '../../lib/axios'
import { notify } from '../../lib/notify'
import * as authApi from '../../features/auth/api/authApi'
import type { LoginRequest } from '../../features/auth/types/auth'
import type { AuthStatus, AuthUser } from '../../types/auth'
import Loader from '../../components/ui/Loader'
import { AuthContext, type AuthContextValue } from './AuthContext'

type Session = {
  status: AuthStatus
  user: AuthUser | null
}

const ANONYMOUS: Session = { status: 'anonymous', user: null }

let restoring: Promise<AuthUser | null> | null = null

// Uses the refresh cookie to log back in after a reload; null = not logged in.
// Shared promise so StrictMode's second effect run doesn't start a second restore
function restoreSession() {
  restoring ??= authApi
    .refresh()
    .then(() => authApi.getMe())
    .then(({ id, email, role, fullName }): AuthUser => ({ id, email, role, fullName }))
    .catch(() => {
      setAccessToken(null)
      return null
    })
    .finally(() => {
      restoring = null
    })

  return restoring
}

type AuthProviderProps = {
  children: ReactNode
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<Session>({ status: 'loading', user: null })
  const accessToken = useSyncExternalStore(subscribeAccessToken, getAccessToken)

  useEffect(() => {
    let active = true
    restoreSession().then((user) => {
      if (active) setSession(user ? { status: 'authenticated', user } : ANONYMOUS)
    })
    return () => {
      active = false
    }
  }, [])

  // Refresh failed mid-session: ProtectedRoute then sends the user to login
  useEffect(() => {
    setSessionExpiredHandler(() => {
      queryClient.clear()
      setSession(ANONYMOUS)
      notify.info('Your session has expired. Please log in again.')
    })
    return () => setSessionExpiredHandler(null)
  }, [queryClient])

  const login = useCallback(async (credentials: LoginRequest) => {
    const data = await authApi.login(credentials)
    setAccessToken(data.accessToken)
    setSession({ status: 'authenticated', user: data.user })
    return data.user
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // Still log out here; the cookie just stays until it expires
    }
    setAccessToken(null)
    // Drop cached data so the next user never sees it
    queryClient.clear()
    setSession(ANONYMOUS)
  }, [queryClient])

  const value = useMemo<AuthContextValue>(
    () => ({ ...session, accessToken, login, logout }),
    [session, accessToken, login, logout],
  )

  // Wait for the refresh check so pages and the navbar don't flash the logged-out view
  if (session.status === 'loading') {
    return (
      <div className="flex min-h-svh flex-col">
        <Loader centered size="lg" label="Loading your session…" />
      </div>
    )
  }

  return <AuthContext value={value}>{children}</AuthContext>
}
