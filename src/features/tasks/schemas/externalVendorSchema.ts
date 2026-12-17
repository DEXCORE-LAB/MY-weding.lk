import { z } from 'zod'
import type { TaskStatusRequest } from '../types/task'
import { optionalMoney, optionalText, requiredText } from './formFields'

// Same limits as the backend TaskStatusRequest
export const EXTERNAL_VENDOR_NAME_MAX = 120
export const EXTERNAL_VENDOR_CONTACT_MAX = 120

// Outside vendor: name, contact and price only (LP)
export const externalVendorSchema = z.object({
  externalVendorName: requiredText(EXTERNAL_VENDOR_NAME_MAX, "Enter the outside vendor's name"),
  externalVendorContact: optionalText(EXTERNAL_VENDOR_CONTACT_MAX),
  externalPrice: optionalMoney,
})

export type ExternalVendorFormInput = z.input<typeof externalVendorSchema>
export type ExternalVendorFormValues = z.output<typeof externalVendorSchema>

// PATCH body for adding or editing the outside vendor
export function toExternalVendorRequest(values: ExternalVendorFormValues): TaskStatusRequest {
  return { status: 'EXTERNAL_VENDOR', ...values }
}
