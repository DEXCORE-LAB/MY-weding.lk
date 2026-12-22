import { useQuery } from '@tanstack/react-query'
import { getVendorApplications } from '../api/vendorApplicationsApi'
import type { ApplicationListParams } from '../types/vendorApplication'
import { vendorApplicationKeys } from './vendorApplicationKeys'

// Keeps showing the last page while the next one loads, but never rows of another tab
export function useVendorApplications(params: ApplicationListParams) {
  return useQuery({
    queryKey: vendorApplicationKeys.list(params),
    queryFn: ({ signal }) => getVendorApplications(params, signal),
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[3].status === params.status ? previous : undefined,
  })
}
