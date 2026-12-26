import { z } from 'zod'
// N's shared field rules, reused as LP asked (rule 5); no tasks file changes
import { optionalText, positiveMoney, requiredText } from '../../tasks/schemas/formFields'
import type { PackageFields, PackageVisibility } from '../types/package'
import type { CategoryAttribute } from '../types/vendor'

// Same limits as the backend PackageCreateRequest
export const PACKAGE_NAME_MAX = 120
export const PACKAGE_DESCRIPTION_MAX = 2000
export const ADVANCE_MIN = 10
export const ADVANCE_MAX = 20

// What the form holds: text everywhere, booleans for checkboxes
export type PackageFormInput = {
  name: string
  description: string
  price: string
  // '' until one is chosen in the Select
  advancePercent: string
  attributes: Record<string, string | boolean>
  // Chosen on create only; edit shows them read only (SMW-134)
  visibility: PackageVisibility
  // '' until a couple is chosen
  coupleUserId: string
}

// What the form gives the page: the fields plus who it's for
export type PackageFormValues = PackageFields & {
  visibility: PackageVisibility
  coupleUserId: number | null
}

// The PUT body and the shared part of the POST body: never visibility or couple
export function toPackageFields({
  name,
  description,
  price,
  advancePercent,
  attributes,
}: PackageFormValues): PackageFields {
  return { name, description, price, advancePercent, attributes }
}

// Format checks only; the backend's fieldErrors cover the rest (SN)
const INTEGER_PATTERN = /^-?\d+$/
const DECIMAL_PATTERN = /^-?\d+(\.\d+)?$/

// Text fields: empty = left out of the request (unless required)
function textAttribute({ label, dataType, required }: CategoryAttribute) {
  return z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      if (value === '') {
        if (required) ctx.addIssue({ code: 'custom', message: `Enter ${label.toLowerCase()}` })
        return
      }
      if (dataType === 'INTEGER' && !INTEGER_PATTERN.test(value)) {
        ctx.addIssue({ code: 'custom', message: 'Enter a whole number, e.g. 8' })
      }
      if (dataType === 'DECIMAL' && !DECIMAL_PATTERN.test(value)) {
        ctx.addIssue({ code: 'custom', message: 'Enter a number, e.g. 5.5' })
      }
    })
    .transform((value) => (value === '' ? undefined : value))
}

// Always sent, so an unticked box is saved as "false" (LP's rule 3)
const booleanAttribute = z.boolean().transform((value) => (value ? 'true' : 'false'))

function attributesSchema(fields: readonly CategoryAttribute[]) {
  const shape: Record<string, z.ZodType<string | undefined, string | boolean>> = {}
  for (const field of fields) {
    shape[field.key] =
      field.dataType === 'BOOLEAN'
        ? (booleanAttribute as z.ZodType<string, boolean>)
        : (textAttribute(field) as z.ZodType<string | undefined, string>)
  }
  return z.object(shape).transform((values) => {
    const attributes: Record<string, string> = {}
    for (const [key, value] of Object.entries(values)) {
      if (value !== undefined) attributes[key] = value
    }
    return attributes
  })
}

const advanceOptions = new Set(
  Array.from({ length: ADVANCE_MAX - ADVANCE_MIN + 1 }, (_, i) => String(ADVANCE_MIN + i)),
)

// Built from the vendor's category fields (GET /categories, matched by /vendor/me's code)
export function buildPackageSchema(
  fields: readonly CategoryAttribute[],
): z.ZodType<PackageFormValues, PackageFormInput> {
  return z
    .object({
      name: requiredText(PACKAGE_NAME_MAX, 'Enter a package name'),
      description: optionalText(PACKAGE_DESCRIPTION_MAX),
      // Whole rupees only (LP's rule 5)
      price: positiveMoney('Enter the price').refine(
        (value) => Number.isInteger(value),
        'Use whole rupees, no cents',
      ),
      advancePercent: z
        .string()
        .refine((value) => advanceOptions.has(value), 'Choose the advance')
        .transform(Number),
      attributes: attributesSchema(fields),
      visibility: z.enum(['PUBLIC', 'PRIVATE']),
      coupleUserId: z.string(),
    })
    // Runs even when another field is wrong, so all errors show at once; it only reads
    // fields without a transform, so their values are safe there (N's pattern)
    .superRefine(
      (values, ctx) => {
        if (values.visibility === 'PRIVATE' && values.coupleUserId === '') {
          ctx.addIssue({ code: 'custom', path: ['coupleUserId'], message: 'Choose the couple' })
        }
      },
      {
        when: (payload) => typeof payload.value === 'object' && payload.value !== null,
      },
    )
    .transform((values) => ({
      ...values,
      coupleUserId: values.coupleUserId === '' ? null : Number(values.coupleUserId),
    }))
}

// Empty form: checkboxes start unticked, everything else empty
export function emptyPackageForm(fields: readonly CategoryAttribute[]): PackageFormInput {
  const attributes: Record<string, string | boolean> = {}
  for (const field of fields) attributes[field.key] = field.dataType === 'BOOLEAN' ? false : ''
  return {
    name: '',
    description: '',
    price: '',
    advancePercent: '',
    attributes,
    visibility: 'PUBLIC',
    coupleUserId: '',
  }
}
