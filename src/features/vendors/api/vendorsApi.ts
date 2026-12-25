import { api } from '../../../lib/axios'
import type { PageResponse } from '../../../types/page'
import type {
  Category,
  PortfolioPhoto,
  VendorDetail,
  VendorListFilters,
  VendorSummary,
} from '../types/vendor'

export async function getCategories(signal?: AbortSignal) {
  const { data } = await api.get<Category[]>('/categories', { signal })
  return data
}

// page is 0-based; the backend allows size up to 50
export async function getVendors(
  filters: VendorListFilters,
  page: number,
  size: number,
  signal?: AbortSignal,
) {
  const params: Record<string, string | number> = { page, size }
  // Only send the filters that are set
  if (filters.category) params.category = filters.category
  if (filters.district) params.district = filters.district
  if (filters.minPrice !== undefined) params.minPrice = filters.minPrice
  if (filters.maxPrice !== undefined) params.maxPrice = filters.maxPrice

  const { data } = await api.get<PageResponse<VendorSummary>>('/vendors', { params, signal })
  return data
}

// 404 when the vendor is unknown, pending or suspended
export async function getVendor(id: number, signal?: AbortSignal) {
  const { data } = await api.get<VendorDetail>(`/vendors/${id}`, { signal })
  return data
}

// Oldest first; 404 like getVendor. No token needed
export async function getVendorPortfolio(id: number, signal?: AbortSignal) {
  const { data } = await api.get<PortfolioPhoto[]>(`/vendors/${id}/portfolio`, { signal })
  return data
}
