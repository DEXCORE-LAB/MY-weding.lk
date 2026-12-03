// Router state a VendorCard passes to the profile, so "Back to vendors" keeps the filters
export type DirectoryLinkState = {
  directorySearch: string
}

export function directoryLinkState(search: string): DirectoryLinkState {
  return { directorySearch: search }
}

// History state can be anything (old entries, other pages), so check it first
export function getDirectorySearch(state: unknown) {
  if (typeof state !== 'object' || state === null || !('directorySearch' in state)) return ''
  const search = state.directorySearch
  return typeof search === 'string' && search.startsWith('?') ? search : ''
}
