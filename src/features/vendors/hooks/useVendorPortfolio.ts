import { useQuery } from '@tanstack/react-query'
import { getVendorPortfolio } from '../api/vendorExtrasApi'
import { vendorKeys } from './vendorKeys'

// Sample data until Sprint 2; the page won't need to change when the API is real
export function useVendorPortfolio(vendorId: number) {
  return useQuery({
    queryKey: vendorKeys.portfolio(vendorId),
    queryFn: () => getVendorPortfolio(vendorId),
  })
}
