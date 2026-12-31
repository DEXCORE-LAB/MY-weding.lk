import type { OwnPackage } from '../types/package'

type StatsPackage = Pick<OwnPackage, 'visibility' | 'status' | 'price'>

export const PACKAGE_FILTERS = ['all', 'active', 'draft', 'private'] as const
export type PackageFilter = (typeof PACKAGE_FILTERS)[number]

export const PACKAGE_FILTER_LABELS: Record<PackageFilter, string> = {
  all: 'All',
  active: 'Active',
  draft: 'Draft',
  private: 'Private',
}

export function isPackageFilter(value: string | null): value is PackageFilter {
  return PACKAGE_FILTERS.some((filter) => filter === value)
}

// Active and Draft are public only; private packages show under All and Private (LP, SMW-148)
export function isActivePackage(p: StatsPackage) {
  return p.visibility === 'PUBLIC' && p.status === 'PUBLISHED'
}

// Draft = not published: the label is the only change (LP)
export function isDraftPackage(p: StatsPackage) {
  return p.visibility === 'PUBLIC' && p.status !== 'PUBLISHED'
}

export function isPrivatePackage(p: StatsPackage) {
  return p.visibility === 'PRIVATE'
}

export function filterPackages<T extends StatsPackage>(packages: readonly T[], filter: PackageFilter) {
  if (filter === 'active') return packages.filter(isActivePackage)
  if (filter === 'draft') return packages.filter(isDraftPackage)
  if (filter === 'private') return packages.filter(isPrivatePackage)
  return [...packages]
}

// averageActivePrice is null when nothing is active (shown as "–")
export function getPackageStats(packages: readonly StatsPackage[]) {
  const active = packages.filter(isActivePackage)
  const total = active.reduce((sum, p) => sum + p.price, 0)
  return {
    all: packages.length,
    active: active.length,
    draft: packages.filter(isDraftPackage).length,
    private: packages.filter(isPrivatePackage).length,
    averageActivePrice: active.length > 0 ? Math.round(total / active.length) : null,
  }
}

export type PackageStats = ReturnType<typeof getPackageStats>
