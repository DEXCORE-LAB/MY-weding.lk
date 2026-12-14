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

  return { names, categories }
}
