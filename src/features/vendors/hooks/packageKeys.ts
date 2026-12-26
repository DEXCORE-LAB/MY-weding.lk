const all = ['packages'] as const

// All package query keys in one place. Public profiles and lists have their own vendorKeys
export const packageKeys = {
  all,
  // The logged-in vendor's packages
  own: () => [...all, 'own'] as const,
  // One own package, under own() so reloading the list reloads it too
  ownOne: (id: number) => [...packageKeys.own(), id] as const,
  // Couples who sent the logged-in vendor a request (private package picker, SMW-134)
  bookingCouples: () => [...all, 'booking-couples'] as const,
  // Private packages made for the logged-in couple
  couple: () => [...all, 'couple'] as const,
  compares: () => [...all, 'compare'] as const,
  // userId null = guest; a couple can also see their private packages, so never share results
  compare: (ids: readonly number[], userId: number | null) =>
    [...packageKeys.compares(), { ids, userId }] as const,
}
