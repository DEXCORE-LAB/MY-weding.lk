import { z } from 'zod'
import {
  MAX_REJECTION_NOTE_LENGTH,
  REJECTION_REASON_CODES,
} from '../constants/vendorApplications'

// Same rules as the backend RejectApplicationRequest + @NoteRequiredForOther (SMW-105)
export const rejectApplicationSchema = z
  .object({
    reasons: z.array(z.enum(REJECTION_REASON_CODES)).min(1, 'Choose at least one reason'),
    // Counted after trimming, and the trimmed text is what gets sent
    note: z
      .string()
      .trim()
      .max(MAX_REJECTION_NOTE_LENGTH, `Use ${MAX_REJECTION_NOTE_LENGTH} characters or fewer`),
  })
  // Only fails when both fields are otherwise fine, so no `when` needed
  .refine((values) => !values.reasons.includes('OTHER') || values.note !== '', {
    path: ['note'],
    error: 'Add a note to explain "Other"',
  })

export type RejectApplicationFormInput = z.input<typeof rejectApplicationSchema>
export type RejectApplicationFormValues = z.output<typeof rejectApplicationSchema>
