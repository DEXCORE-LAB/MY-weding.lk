import type { ForumPostVisibility } from '../types/forum'

// ?visibility=HIDDEN; left out on the All tab
export const VISIBILITY_PARAM = 'visibility'

export const ADMIN_FORUM_TABS: { value?: ForumPostVisibility; label: string }[] = [
  { value: undefined, label: 'All' },
  { value: 'VISIBLE', label: 'Visible' },
  { value: 'HIDDEN', label: 'Hidden' },
]

// Anything else in the URL means All
export function parseVisibility(params: URLSearchParams): ForumPostVisibility | undefined {
  const value = params.get(VISIBILITY_PARAM)
  return value === 'VISIBLE' || value === 'HIDDEN' ? value : undefined
}
