// The list's query from the card link (ForumThreadLinkState); only a "?..." string is trusted
export function readListSearch(state: unknown) {
  if (typeof state !== 'object' || state === null || !('listSearch' in state)) return ''
  const { listSearch } = state
  return typeof listSearch === 'string' && listSearch.startsWith('?') ? listSearch : ''
}

// 0-based replies page -> URL; page 1 is left out
export function pageParams(page: number) {
  const params = new URLSearchParams()
  if (page > 0) params.set('page', String(page + 1))
  return params
}
