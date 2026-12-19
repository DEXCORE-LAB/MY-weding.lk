import type { District } from '../../../constants/districts'
import type { VendorCategory } from './vendor'

// The logged-in vendor's own business, from GET /vendor/me (SMW-110).
// The category comes back even when an admin has made it inactive
export type VendorMe = {
  id: number
  businessName: string
  district: District
  category: VendorCategory
}
