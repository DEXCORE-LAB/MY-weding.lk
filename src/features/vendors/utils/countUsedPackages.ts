import type { OwnPackage } from '../types/package'

// Counted like the backend: drafts and unpublished ones count, private ones don't.
// Deleted ones are never in the list
export function countUsedPackages(packages: readonly Pick<OwnPackage, 'visibility'>[]) {
  return packages.filter((p) => p.visibility === 'PUBLIC').length
}
