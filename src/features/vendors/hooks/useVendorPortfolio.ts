import { useQuery } from '@tanstack/react-query'
import { getVendorPortfolio } from '../api/vendorsApi'
import { vendorKeys } from './vendorKeys'

const STALE_MS = 5 * 60 * 1000
const REFRESH_MS = 30 * 60 * 1000

// S3 photo links expire after 60 minutes, so the list (with fresh links) reloads every
// 30 minutes while the page is open, and on coming back to the tab once it's 5 minutes old
export function useVendorPortfolio(vendorId: number) {
  return useQuery({
    queryKey: vendorKeys.portfolio(vendorId),
    queryFn: ({ signal }) => getVendorPortfolio(vendorId, signal),
    staleTime: STALE_MS,
    refetchOnWindowFocus: true,
    // Not after an error: the error card has its own "Try again"
    refetchInterval: (query) => (query.state.status === 'error' ? false : REFRESH_MS),
  })
}
