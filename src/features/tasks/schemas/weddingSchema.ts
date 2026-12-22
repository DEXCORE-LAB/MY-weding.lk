import { z } from 'zod'
import { isDistrict, type District } from '../../../constants/districts'
import { optionalDate, optionalText } from './formFields'

// Same limit as the backend WeddingDetailsRequest
export const VENUE_NAME_MAX = 100

// All optional, but always sent together: PUT clears a field left out.
// The backend checks for past dates, because a saved one may stay
export const weddingSchema = z.object({
  weddingDate: optionalDate,
  venueName: optionalText(VENUE_NAME_MAX),
  district: z
    .string()
    .refine((value) => value === '' || isDistrict(value), 'Choose a district from the list')
    .transform((value) => (value === '' ? null : (value as District))),
})

export type WeddingFormInput = z.input<typeof weddingSchema>
export type WeddingFormValues = z.output<typeof weddingSchema>
