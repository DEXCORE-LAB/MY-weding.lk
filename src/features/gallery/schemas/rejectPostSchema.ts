import { z } from 'zod'
import { MAX_REJECT_REASON_LENGTH } from '../constants/galleryLimits'

// Same rules as the backend RejectGalleryPostRequest
export const rejectPostSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, 'Tell the couple what to change')
    .max(MAX_REJECT_REASON_LENGTH, `Use ${MAX_REJECT_REASON_LENGTH} characters or fewer`),
})

export type RejectPostFormValues = z.infer<typeof rejectPostSchema>
