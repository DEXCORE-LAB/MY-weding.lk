import { useMemo } from 'react'
// Read-only use of the vendors feature (LP OK, SMW-108); change nothing there
import { useCategories } from '../../vendors/hooks/useCategories'
import type { Category } from '../../vendors/types/vendor'

// Tasks only carry vendorCategoryId, so names come from GET /categories
export function useVendorCategoryNames() {
  const categories = useCategories()

  const names = useMemo(
    () => new Map<Category['id'], string>((categories.data ?? []).map((c) => [c.id, c.name])),
    [categories.data],
  )

  // The API lists active categories only, and a task's category can't be deleted, so missing
  // means switched off. isSuccess: never while loading or after a failed load (LP)
  const isNoLongerOffered = (id: number) => categories.isSuccess && !names.has(id)

  // undefined while loading, or if the list failed
  const getCategoryText = (id: number) =>
    names.get(id) ?? (isNoLongerOffered(id) ? 'No longer offered' : undefined)

  return { categories, isNoLongerOffered, getCategoryText }
}
