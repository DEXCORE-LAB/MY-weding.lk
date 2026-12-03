import type { PackageAttribute } from '../types/vendor'

const numberFormat = new Intl.NumberFormat('en-LK', { maximumFractionDigits: 2 })

// The backend sends every value as text; this makes it readable
// e.g. INTEGER "200" + "guests" -> "200 guests", BOOLEAN "true" -> "Yes"
export function formatAttributeValue({ dataType, value, unit }: PackageAttribute) {
  switch (dataType) {
    case 'BOOLEAN':
      if (value === 'true') return 'Yes'
      if (value === 'false') return 'No'
      return value
    case 'INTEGER':
    case 'DECIMAL': {
      const number = Number(value)
      // Show odd values as they are instead of "NaN"
      if (value.trim() === '' || !Number.isFinite(number)) return value
      const formatted = numberFormat.format(number)
      return unit ? `${formatted} ${unit}` : formatted
    }
    default:
      return value
  }
}
