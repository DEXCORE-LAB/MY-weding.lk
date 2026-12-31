import { z } from 'zod'
import { RSVP_STATUSES } from '../constants/guestOptions'
import type { GuestRequest } from '../types/guest'
import { optionalText, requiredId, requiredSide, requiredText } from './formFields'

// Rules match the backend GuestRequest. Phone and email aren't in the form, see keepSavedContact
export const guestSchema = z
  .object({
    householdId: requiredId('Choose a household'),
    fullName: requiredText(100, "Enter the guest's name"),
    side: requiredSide,
    rsvpStatus: z.string().pipe(z.enum(RSVP_STATUSES, 'Choose a reply')),
    tableLabel: optionalText(30),
  })
  // Only attending guests get a table (backend GUEST_TABLE_NEEDS_ACCEPTED), so drop it otherwise
  .transform((values) => ({
    ...values,
    tableLabel: values.rsvpStatus === 'ACCEPTED' ? values.tableLabel : null,
  })) satisfies z.ZodType<Omit<GuestRequest, 'phone' | 'email'>, GuestFormInput>

// Input: what the form holds (all strings); output: the request body
export type GuestFormInput = {
  householdId: string
  fullName: string
  side: string
  rsvpStatus: string
  tableLabel: string
}
export type GuestFormValues = z.output<typeof guestSchema>
