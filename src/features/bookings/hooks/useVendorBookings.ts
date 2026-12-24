import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { getVendorBookings } from '../api/vendorBookingApi'
import {
  VENDOR_BOOKINGS_PAGE_SIZE,
  vendorBookingTabStatuses,
  type VendorBookingTab,
} from '../constants/vendorBookingTabs'
import { vendorBookingKeys } from './vendorBookingKeys'

// One page (0-based) of one tab, newest first
export function useVendorBookings(tab: VendorBookingTab, page: number) {
  return useQuery({
    queryKey: vendorBookingKeys.list(tab, page),
    queryFn: ({ signal }) =>
      getVendorBookings(vendorBookingTabStatuses(tab), page, VENDOR_BOOKINGS_PAGE_SIZE, signal),
    // The old cards stay while the next page loads
    placeholderData: keepPreviousData,
    // 403 = vendor not approved; a second try won't change that
    retry: (failureCount, error) => getErrorStatus(error) !== 403 && failureCount < 1,
  })
}
