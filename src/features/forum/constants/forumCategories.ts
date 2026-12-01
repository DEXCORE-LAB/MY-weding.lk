// Same codes as the backend
const FORUM_CATEGORY_LABELS = {
  COUPLE_DISCUSSIONS: 'Couple discussions',
  VENDOR_DISCUSSIONS: 'Vendor discussions',
  COMMON_QUERIES: 'Common queries',
  VENDOR_REVIEWS: 'Vendor reviews',
} as const

export type ForumCategory = keyof typeof FORUM_CATEGORY_LABELS

// For the category filter
export const FORUM_CATEGORIES: { value: ForumCategory; label: string }[] = (
  Object.keys(FORUM_CATEGORY_LABELS) as ForumCategory[]
).map((code) => ({ value: code, label: FORUM_CATEGORY_LABELS[code] }))

export function forumCategoryLabel(code: ForumCategory) {
  return FORUM_CATEGORY_LABELS[code]
}

// Checks a value from the URL
export function isForumCategory(value: string): value is ForumCategory {
  return Object.hasOwn(FORUM_CATEGORY_LABELS, value)
}
