import { z } from 'zod'
import type { HouseholdRequest } from '../types/guest'
import { optionalEmail, optionalPhone, optionalText, requiredSide, requiredText } from './formFields'

// Rules match the backend HouseholdRequest
export const householdSchema = z.object({
  name: requiredText(100, 'Enter a household name'),
  side: requiredSide,
  contactEmail: optionalEmail,
  contactPhone: optionalPhone,
  notes: optionalText(500),
}) satisfies z.ZodType<HouseholdRequest, HouseholdFormInput>

// Input: what the form holds (all strings); output: the request body
export type HouseholdFormInput = {
  name: string
  side: string
  contactEmail: string
  contactPhone: string
  notes: string
}
export type HouseholdFormValues = z.output<typeof householdSchema>
