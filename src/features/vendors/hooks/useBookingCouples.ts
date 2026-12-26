import { useQuery } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { getBookingCouples } from '../api/packagesApi'
import { packageKeys } from './packageKeys'

// Couples the vendor can make a private package for (SMW-134)
export function useBookingCouples() {
  return useQuery({
    queryKey: packageKeys.bookingCouples(),
    queryFn: ({ signal }) => getBookingCouples(signal),
    // 403 = vendor not approved; a second try won't change that
    retry: (failureCount, error) => getErrorStatus(error) !== 403 && failureCount < 1,
  })
}
