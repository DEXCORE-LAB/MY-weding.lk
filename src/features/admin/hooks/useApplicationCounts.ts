import { useQueries } from '@tanstack/react-query'
import { getVendorApplications } from '../api/vendorApplicationsApi'
import type { VendorApplicationStatus } from '../types/vendorApplication'
import { vendorApplicationKeys } from './vendorApplicationKeys'

const STATUSES: VendorApplicationStatus[] = ['PENDING', 'APPROVED', 'REJECTED']

// No count endpoint, so ask for one row per status and read totalElements
export function useApplicationCounts() {
  return useQueries({
    queries: STATUSES.map((status) => {
      const params = { status, page: 0, size: 1 }
      return {
        queryKey: vendorApplicationKeys.list(params),
        queryFn: ({ signal }: { signal: AbortSignal }) => getVendorApplications(params, signal),
      }
    }),
    combine: (results) => {
      const [PENDING, APPROVED, REJECTED] = results.map((r) => r.data?.totalElements)
      const loaded =
        PENDING !== undefined && APPROVED !== undefined && REJECTED !== undefined
      return {
        // undefined = not loaded
        counts: {
          ALL: loaded ? PENDING + APPROVED + REJECTED : undefined,
          PENDING,
          APPROVED,
          REJECTED,
        },
        isError: results.some((r) => r.isError && r.data === undefined),
      }
    },
  })
}
