import { skipToken, useQuery } from '@tanstack/react-query'
import { useAuth } from '../../../hooks/useAuth'
import { refreshSession } from '../../../lib/axios'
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

  return useQuery({
    queryKey: packageKeys.compare(ids, userId),
    queryFn:
      ids.length === 0
        ? skipToken
        : async ({ signal }) => {
            if (userId !== null) {
              try {
                await refreshSession()
              } catch {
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
}
