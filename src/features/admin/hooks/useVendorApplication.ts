import { useQuery } from '@tanstack/react-query'
import { getVendorApplication } from '../api/vendorApplicationsApi'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { vendorApplicationKeys } from './vendorApplicationKeys'

// Ids are positive whole numbers; anything else is "not found" without a request
export function isApplicationId(id: string | undefined): id is string {
  return id !== undefined && /^[1-9]\d{0,17}$/.test(id)
}

export function useVendorApplication(id: string | undefined) {
  return useQuery({
    queryKey: vendorApplicationKeys.detail(id ?? ''),
    queryFn: ({ signal }) => getVendorApplication(id ?? '', signal),
    enabled: isApplicationId(id),
    // A 404 won't change on a second try
    retry: (failureCount, error) => getErrorStatus(error) !== 404 && failureCount < 1,
  })
}
