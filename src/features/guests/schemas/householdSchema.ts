import { z } from 'zod'
import type { HouseholdRequest } from '../types/guest'
import { optionalEmail, optionalPhone, optionalText, requiredSide, requiredText } from './formFields'

// Rules match the backend HouseholdRequest. savedPhone: the household's number now, null when adding
export function householdSchema(savedPhone: string | null) {
  return z.object({
    name: requiredText(100, 'Enter a household name'),
    side: requiredSide,
    contactEmail: optionalEmail,
    contactPhone: optionalPhone(savedPhone),
    notes: optionalText(500),
  }) satisfies z.ZodType<HouseholdRequest, HouseholdFormInput>
}

// Input: what the form holds (all strings); output: the request body
export type HouseholdFormInput = {
  name: string
  side: string
  contactEmail: string
  contactPhone: string
  notes: string
}
export type HouseholdFormValues = z.output<ReturnType<typeof householdSchema>>
