import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getVendors } from '../api/vendorsApi'
import type { VendorListFilters } from '../types/vendor'
import { vendorKeys } from './vendorKeys'

type UseVendorsArgs = {
  filters: VendorListFilters
  page: number // 0-based
  size: number
}

// Keeps showing the last results while the next page or filter loads
export function useVendors({ filters, page, size }: UseVendorsArgs) {
  return useQuery({
    queryKey: vendorKeys.list(filters, page, size),
    queryFn: ({ signal }) => getVendors(filters, page, size, signal),
    placeholderData: keepPreviousData,
  })
}
