import type { WeddingStyle } from '../types/gallery'

export const weddingStyleLabels: Record<WeddingStyle, string> = {
  PORUWA: 'Poruwa',
  BEACH: 'Beach',
  GARDEN: 'Garden',
  BALLROOM: 'Ballroom',
  DESTINATION: 'Destination',
}

export const WEDDING_STYLES = Object.keys(weddingStyleLabels) as WeddingStyle[]

// Ready to pass to Select as options
export const weddingStyleOptions = WEDDING_STYLES.map((style) => ({
  value: style,
  label: weddingStyleLabels[style],
}))
