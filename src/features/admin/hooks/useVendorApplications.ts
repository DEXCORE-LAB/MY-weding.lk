import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getVendorApplications } from '../api/vendorApplicationsApi'
import type { ApplicationListParams } from '../types/vendorApplication'
import { vendorApplicationKeys } from './vendorApplicationKeys'

// Keeps showing the last page while the next page or tab loads
export function useVendorApplications(params: ApplicationListParams) {
  return useQuery({
    queryKey: vendorApplicationKeys.list(params),
    queryFn: ({ signal }) => getVendorApplications(params, signal),
    placeholderData: keepPreviousData,
  })
}
