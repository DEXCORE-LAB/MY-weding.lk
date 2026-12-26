// N's helper, reused as LP asked (rule 5); no tasks file changes
import { toMoneyInput } from '../../tasks/utils/moneyInput'
import type { PackageFormInput } from '../schemas/packageSchema'
import type { OwnPackage } from '../types/package'
import type { CategoryAttribute } from '../types/vendor'

// Fills the edit form (and a private copy, SMW-134). Only the category's current fields are used: saving replaces
// every attribute, so a value for a field the category no longer has is dropped
export function packageToForm(
  ownPackage: OwnPackage,
  fields: readonly CategoryAttribute[],
): PackageFormInput {
  const saved = new Map(ownPackage.attributes.map((attribute) => [attribute.key, attribute.value]))
  const attributes: Record<string, string | boolean> = {}
  for (const field of fields) {
    const value = saved.get(field.key)
    attributes[field.key] = field.dataType === 'BOOLEAN' ? value === 'true' : (value ?? '')
  }

  return {
    name: ownPackage.name,
    description: ownPackage.description ?? '',
    // Plain digits while editing (SMW-108); cents stay visible so the whole-rupee check shows
    price: toMoneyInput(ownPackage.price),
    advancePercent: String(ownPackage.advancePercent),
    attributes,
    visibility: ownPackage.visibility,
    coupleUserId: ownPackage.coupleUserId === null ? '' : String(ownPackage.coupleUserId),
  }
}
