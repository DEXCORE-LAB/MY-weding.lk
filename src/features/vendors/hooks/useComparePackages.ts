import { useState } from 'react'
import { skipToken, useQuery } from '@tanstack/react-query'
import { useAuth } from '../../../hooks/useAuth'
import { refreshSessionOrExpire } from '../../../lib/axios'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { comparePackages } from '../api/packagesApi'
import { packageKeys } from './packageKeys'

// The login couldn't be refreshed, so compare was never called
export class SessionCheckError extends Error {
  constructor() {
    super("Couldn't confirm your login.")
    this.name = 'SessionCheckError'
  }
}

// Compare is public, but an expired token counts as a guest there. So when logged in,
// get a fresh token first; never fall back to guest results
export function useComparePackages(ids: readonly number[]) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  // A failed refresh logs the user out. Stay stopped until a reload, so the
  // guest query that would follow never runs
  const [loginLost, setLoginLost] = useState(false)

  const query = useQuery({
    queryKey: packageKeys.compare(ids, userId),
    queryFn:
      ids.length === 0 || loginLost
        ? skipToken
        : async ({ signal }) => {
            if (userId !== null) {
              try {
                await refreshSessionOrExpire()
              } catch {
                setLoginLost(true)
                throw new SessionCheckError()
              }
            }
            return comparePackages(ids, signal)
          },
    // 400/404 won't change on a second try, and a failed refresh shouldn't be repeated
    retry: (failureCount, error) => {
      if (error instanceof SessionCheckError) return false
      const status = getErrorStatus(error)
      return status !== 400 && status !== 404 && failureCount < 1
    },
  })

  return { query, loginLost }
}
