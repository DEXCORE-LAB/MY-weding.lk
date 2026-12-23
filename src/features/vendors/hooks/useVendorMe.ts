import { skipToken, useQuery } from '@tanstack/react-query'
import { useAuth } from '../../../hooks/useAuth'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { getVendorMe } from '../api/packagesApi'
import { vendorKeys } from './vendorKeys'

// The logged-in vendor's business profile (package form + business profile page).
// fresh: always reload on open, for forms that save every field (SMW-121)
export function useVendorMe({ fresh = false }: { fresh?: boolean } = {}) {
  const { user } = useAuth()
  const userId = user?.id ?? null

  return useQuery({
    queryKey: vendorKeys.me(userId),
    // Only vendors can call it; the route guard makes sure of that
    queryFn: userId === null ? skipToken : ({ signal }) => getVendorMe(signal),
    // 403 = not approved or not a vendor; a second try won't change that
    retry: (failureCount, error) => getErrorStatus(error) !== 403 && failureCount < 1,
    refetchOnMount: fresh ? 'always' : true,
  })
}
