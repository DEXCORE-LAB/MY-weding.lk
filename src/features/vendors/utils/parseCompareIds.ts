import { COMPARE_LIMIT } from '../constants/packageLimits'
import { parseVendorId } from './parseVendorId'

// "?ids=6,8,x,6" -> [6, 8]. Bad values and repeats are dropped, order is kept.
// Only the first COMPARE_LIMIT are used; tooMany says some were left out
export function parseCompareIds(raw: string | null) {
  const ids: number[] = []
  for (const part of (raw ?? '').split(',')) {
    // Same rule as a vendor id: a positive whole number
    const id = parseVendorId(part.trim())
    if (id !== undefined && !ids.includes(id)) ids.push(id)
  }
  return { ids: ids.slice(0, COMPARE_LIMIT), tooMany: ids.length > COMPARE_LIMIT }
}
