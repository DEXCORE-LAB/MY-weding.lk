import type { VendorListFilters } from '../types/vendor'

// All vendor query keys in one place, so invalidating ['vendors'] clears every list
export const vendorKeys = {
  all: ['vendors'] as const,
  lists: () => [...vendorKeys.all, 'list'] as const,
  list: (filters: VendorListFilters, page: number, size: number) =>
    [...vendorKeys.lists(), { ...filters, page, size }] as const,
  details: () => [...vendorKeys.all, 'detail'] as const,
  detail: (id: number) => [...vendorKeys.details(), id] as const,
  portfolio: (id: number) => [...vendorKeys.detail(id), 'portfolio'] as const,
  reviews: (id: number) => [...vendorKeys.detail(id), 'reviews'] as const,
}

export const categoryKeys = {
  all: ['categories'] as const,
}
