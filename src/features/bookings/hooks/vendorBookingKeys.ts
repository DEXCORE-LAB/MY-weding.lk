import type { VendorBookingTab } from '../constants/vendorBookingTabs'

const all = ['vendor-bookings'] as const

// All vendor booking query keys; invalidating `all` reloads lists, count and details
export const vendorBookingKeys = {
  all,
  lists: () => [...all, 'list'] as const,
  list: (tab: VendorBookingTab, page: number) => [...vendorBookingKeys.lists(), { tab, page }] as const,
  // Number of PENDING requests for the tab badge
  pendingCount: () => [...all, 'pending-count'] as const,
  detail: (id: number) => [...all, 'detail', id] as const,
}
