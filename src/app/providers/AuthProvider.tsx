import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { getAccessToken, setAccessToken, subscribeAccessToken } from '../../lib/accessToken'
import { setSessionExpiredHandler } from '../../lib/axios'
import { notify } from '../../lib/notify'
import * as authApi from '../../features/auth/api/authApi'
import type { LoginRequest, UserResponse } from '../../features/auth/types/auth'
import type { AuthStatus, AuthUser } from '../../types/auth'
import Loader from '../../components/ui/Loader'
import { AuthContext, type AuthContextValue } from './AuthContext'

type Session = {
  status: AuthStatus
  user: AuthUser | null
}

const ANONYMOUS: Session = { status: 'anonymous', user: null }

function toAuthUser({ id, email, role, fullName, emailVerified }: UserResponse): AuthUser {
  return { id, email, role, fullName, emailVerified }
}

let restoring: Promise<AuthUser | null> | null = null

// Uses the refresh cookie to log back in after a reload; null = not logged in.
// Shared promise so StrictMode's second effect run doesn't start a second restore
function restoreSession() {
  restoring ??= authApi
    .refresh()
    .then(() => authApi.getMe())
    .then(toAuthUser)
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
    // Login doesn't send emailVerified, so ask /me. If that fails, stay logged in
    // with null (unknown) so the verify banner stays hidden
    const me = await authApi.getMe().catch(() => null)
    const user: AuthUser = {
      ...data.user,
      emailVerified: me?.id === data.user.id ? me.emailVerified : null,
    }
    setSession({ status: 'authenticated', user })
    return user
  }, [])

  const refreshUser = useCallback(async () => {
    if (!getAccessToken()) return
    let me: UserResponse
    try {
      me = await authApi.getMe()
    } catch {
      // Keep the current user; a dead session is handled by the 401 interceptor
      return
    }
    // Skip it if the user logged out or switched account while we waited
    setSession((prev) =>
      prev.user?.id === me.id ? { status: 'authenticated', user: toAuthUser(me) } : prev,
    )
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
    () => ({ ...session, accessToken, login, logout, refreshUser }),
    [session, accessToken, login, logout, refreshUser],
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
