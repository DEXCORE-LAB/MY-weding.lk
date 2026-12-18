import type { PackageListing } from '../types/package'
import { formatAttributeValue } from './formatAttributeValue'

export type CompareRow = {
  key: string
  label: string
  // One per package, same order; null = this package doesn't have the field
  cells: (string | null)[]
}

// One row per attribute found in any package, in the order they first appear.
// Packages from other categories get null cells, shown as "–"
export function buildCompareRows(listings: readonly PackageListing[]): CompareRow[] {
  const rows = new Map<string, CompareRow>()

  listings.forEach((listing, column) => {
    for (const attribute of listing.attributes) {
      let row = rows.get(attribute.key)
      if (!row) {
        row = { key: attribute.key, label: attribute.label, cells: listings.map(() => null) }
        rows.set(attribute.key, row)
      }
      row.cells[column] = formatAttributeValue(attribute)
    }
  })

  return [...rows.values()]
}
