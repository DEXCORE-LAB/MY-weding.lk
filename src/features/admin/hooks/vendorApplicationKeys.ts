import type { ApplicationListParams } from '../types/vendorApplication'

// All query keys in one place, so invalidating `all` refreshes lists and details
export const vendorApplicationKeys = {
  all: ['admin', 'vendor-applications'] as const,
  lists: () => [...vendorApplicationKeys.all, 'list'] as const,
  list: (params: ApplicationListParams) => [...vendorApplicationKeys.lists(), params] as const,
  details: () => [...vendorApplicationKeys.all, 'detail'] as const,
  detail: (id: string) => [...vendorApplicationKeys.details(), id] as const,
}
