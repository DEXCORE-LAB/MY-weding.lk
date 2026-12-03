import { useQuery } from '@tanstack/react-query'
import { getVendorReviews } from '../api/vendorExtrasApi'
import { vendorKeys } from './vendorKeys'

// Sample data until reviews come from the forum (Sprint 2); first page only for now
export function useVendorReviews(vendorId: number) {
  return useQuery({
    queryKey: vendorKeys.reviews(vendorId),
    queryFn: () => getVendorReviews(vendorId),
  })
}
