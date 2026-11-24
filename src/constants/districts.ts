// The 25 districts of Sri Lanka, codes match the backend
const DISTRICT_LABELS = {
  AMPARA: 'Ampara',
  ANURADHAPURA: 'Anuradhapura',
  BADULLA: 'Badulla',
  BATTICALOA: 'Batticaloa',
  COLOMBO: 'Colombo',
  GALLE: 'Galle',
  GAMPAHA: 'Gampaha',
  HAMBANTOTA: 'Hambantota',
  JAFFNA: 'Jaffna',
  KALUTARA: 'Kalutara',
  KANDY: 'Kandy',
  KEGALLE: 'Kegalle',
  KILINOCHCHI: 'Kilinochchi',
  KURUNEGALA: 'Kurunegala',
  MANNAR: 'Mannar',
  MATALE: 'Matale',
  MATARA: 'Matara',
  MONARAGALA: 'Monaragala',
  MULLAITIVU: 'Mullaitivu',
  NUWARA_ELIYA: 'Nuwara Eliya',
  POLONNARUWA: 'Polonnaruwa',
  PUTTALAM: 'Puttalam',
  RATNAPURA: 'Ratnapura',
  TRINCOMALEE: 'Trincomalee',
  VAVUNIYA: 'Vavuniya',
} as const

export type District = keyof typeof DISTRICT_LABELS

// Ready to pass to Select as options
export const DISTRICTS: { value: District; label: string }[] = (
  Object.keys(DISTRICT_LABELS) as District[]
).map((code) => ({ value: code, label: DISTRICT_LABELS[code] }))

export function districtLabel(code: District) {
  return DISTRICT_LABELS[code]
}

// Turns a Select's string value back into a District
export function isDistrict(value: string): value is District {
  return Object.hasOwn(DISTRICT_LABELS, value)
}
