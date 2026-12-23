import { z } from 'zod'
import { MESSAGE_MAX, SUBJECT_MAX, SUPPORT_CATEGORIES } from '../constants/supportTexts'
import type { CreateSupportTicketRequest, SupportMessageRequest } from '../types/support'

// Trimmed first, like the backend does
const messageField = z
  .string()
  .trim()
  .min(1, 'Write a message first')
  .max(MESSAGE_MAX, `Use ${MESSAGE_MAX} characters or fewer`)

export const supportTicketSchema = z.object({
  category: z.string().pipe(z.enum(SUPPORT_CATEGORIES, 'Choose a category')),
  subject: z
    .string()
    .trim()
    .min(1, 'Enter a subject')
    .max(SUBJECT_MAX, `Use ${SUBJECT_MAX} characters or fewer`),
  message: messageField,
}) satisfies z.ZodType<CreateSupportTicketRequest, SupportTicketFormInput>

// Input: what the form holds (all strings); output: the request body
export type SupportTicketFormInput = {
  category: string
  subject: string
  message: string
}
export type SupportTicketFormValues = z.output<typeof supportTicketSchema>

export const supportMessageSchema = z.object({
  message: messageField,
}) satisfies z.ZodType<SupportMessageRequest, SupportMessageRequest>
