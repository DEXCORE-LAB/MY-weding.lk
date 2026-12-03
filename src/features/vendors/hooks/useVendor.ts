import { skipToken, useQuery } from '@tanstack/react-query'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { getVendor } from '../api/vendorsApi'
import { vendorKeys } from './vendorKeys'

// Retrying won't make a missing vendor appear
function shouldRetry(failureCount: number, error: Error) {
  const status = getErrorStatus(error)
  if (status === 404 || status === 400) return false
  return failureCount < 1
}

// id is undefined when the URL id isn't a valid number: no request is made
export function useVendor(id: number | undefined) {
  return useQuery({
    // 0 is never a real id; skipToken means it's never fetched anyway
    queryKey: vendorKeys.detail(id ?? 0),
    queryFn: id === undefined ? skipToken : ({ signal }) => getVendor(id, signal),
    retry: shouldRetry,
  })
}
