import { z } from 'zod'
import { POSTABLE_CATEGORIES } from '../constants/forumPermissions'
import type {
  CreateForumCommentRequest,
  CreateForumPostRequest,
  HideForumPostRequest,
} from '../types/forum'

// Same limits as the backend; text is trimmed first, like the backend does
export const forumPostSchema = z.object({
  category: z.string().pipe(z.enum(POSTABLE_CATEGORIES, 'Choose a category')),
  title: z
    .string()
    .trim()
    .min(5, 'Use at least 5 characters')
    .max(150, 'Use 150 characters or fewer'),
  body: z
    .string()
    .trim()
    .min(10, 'Use at least 10 characters')
    .max(5000, 'Use 5000 characters or fewer'),
}) satisfies z.ZodType<CreateForumPostRequest, ForumPostFormInput>

// Input: what the form holds (all strings); output: the request body
export type ForumPostFormInput = {
  category: string
  title: string
  body: string
}
export type ForumPostFormValues = z.output<typeof forumPostSchema>

// Editing: the category can't be changed
export const forumPostEditSchema = forumPostSchema.omit({ category: true })
export type ForumPostEditFormValues = z.output<typeof forumPostEditSchema>

export const forumReplySchema= z.object({
  body: z.string().trim().min(1, 'Write a reply first').max(2000, 'Use 2000 characters or fewer'),
}) satisfies z.ZodType<CreateForumCommentRequest, ForumReplyFormValues>

export type ForumReplyFormValues = { body: string }

export const MAX_HIDE_REASON_LENGTH = 200

export const hidePostSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, 'Write a reason first')
    .max(MAX_HIDE_REASON_LENGTH, `Use ${MAX_HIDE_REASON_LENGTH} characters or fewer`),
}) satisfies z.ZodType<HideForumPostRequest, HidePostFormValues>

export type HidePostFormValues = { reason: string }
