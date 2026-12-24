import { useQuery } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { getVendorBookings } from '../api/vendorBookingApi'
import { vendorBookingKeys } from './vendorBookingKeys'

// How many requests are PENDING. One booking per page is enough: we only read totalElements.
// If it fails the page just hides the count. Off on the Pending tab, where the list gives the number
export function useVendorBookingCount(enabled: boolean) {
  return useQuery({
    queryKey: vendorBookingKeys.pendingCount(),
    enabled,
    queryFn: ({ signal }) => getVendorBookings(['PENDING'], 0, 1, signal),
    select: (page) => page.totalElements,
    retry: (failureCount, error) => getErrorStatus(error) !== 403 && failureCount < 1,
  })
}
