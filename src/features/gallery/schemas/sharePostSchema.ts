import { z } from 'zod'
import { MAX_STORY_LENGTH } from '../constants/galleryLimits'
import type { SharePostRequest } from '../types/coupleGallery'
import { WEDDING_STYLES } from '../utils/weddingStyleLabels'

// Same rules as the backend. The photos aren't form fields, SharePostForm checks them itself
export const sharePostSchema = z.object({
  style: z.string().pipe(z.enum(WEDDING_STYLES, 'Choose a wedding style')),
  story: z
    .string()
    .trim()
    .min(1, 'Tell your story')
    .max(MAX_STORY_LENGTH, `Use ${MAX_STORY_LENGTH} characters or fewer`),
}) satisfies z.ZodType<Omit<SharePostRequest, 'photoIds'>, SharePostFormInput>

// Input: what the form holds (all strings); output: the request body
export type SharePostFormInput = {
  style: string
  story: string
}
export type SharePostFormValues = z.output<typeof sharePostSchema>
