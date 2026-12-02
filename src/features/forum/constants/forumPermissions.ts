import type { Role } from '../../../types/role'

// Only these roles can post; any other (or future) role can't
const CAN_POST: readonly Role[] = ['COUPLE', 'VENDOR']

export function canPostInForum(role: Role) {
  return CAN_POST.includes(role)
}
