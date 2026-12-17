import { useQuery } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { getOwnPackages } from '../api/packagesApi'
import { packageKeys } from './packageKeys'

// The logged-in vendor's packages, in backend order
export function useOwnPackages() {
  return useQuery({
    queryKey: packageKeys.own(),
    queryFn: ({ signal }) => getOwnPackages(signal),
    // 403 = vendor not approved; a second try won't change that
    retry: (failureCount, error) => getErrorStatus(error) !== 403 && failureCount < 1,
  })
}
