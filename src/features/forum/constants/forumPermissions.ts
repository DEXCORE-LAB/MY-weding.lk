import type { Role } from '../../../types/role'
import type { ForumCategory } from './forumCategories'

// Only these roles can post; any other (or future) role can't
const CAN_POST: readonly Role[] = ['COUPLE', 'VENDOR']

export function canPostInForum(role: Role) {
  return CAN_POST.includes(role)
}

// Where couples and vendors can start a discussion (same list as the backend's ForumWriteService).
// Vendor reviews need a paid advance, which doesn't exist yet. Replies work in every category
export const POSTABLE_CATEGORIES = [
  'COUPLE_DISCUSSIONS',
  'VENDOR_DISCUSSIONS',
  'COMMON_QUERIES',
] as const satisfies readonly ForumCategory[]
