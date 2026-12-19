import { skipToken, useQuery } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { getOwnPackage } from '../api/packagesApi'
import { packageKeys } from './packageKeys'

// One of the vendor's own packages, fresh (edits left can change)
export function useOwnPackage(id: number | undefined) {
  return useQuery({
    queryKey: packageKeys.ownOne(id ?? 0),
    queryFn: id === undefined ? skipToken : ({ signal }) => getOwnPackage(id, signal),
    // 403 = not approved, 404 = gone or not theirs; a second try won't change either
    retry: (failureCount, error) => {
      const status = getErrorStatus(error)
      return status !== 403 && status !== 404 && failureCount < 1
    },
  })
}
