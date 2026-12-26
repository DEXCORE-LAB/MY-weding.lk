import type { BookingCouple, CoupleNames } from '../types/package'

// UTC, so the yyyy-mm-dd date never moves a day
const weddingDay = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

// "Nimali & Kasun", one name if only one is set, null when there are none
export function coupleNamesText(names: CoupleNames | null) {
  const parts = [names?.brideName?.trim(), names?.groomName?.trim()].filter(Boolean)
  return parts.length > 0 ? parts.join(' & ') : null
}

// Who a private package is for, on the vendor's card and edit page (SMW-134)
export function packageCoupleText(names: CoupleNames | null) {
  if (names === null) return 'a couple whose account no longer exists'
  return coupleNamesText(names) ?? "a couple who hasn't added their names yet"
}

// "4 Dec 2027"; anything unreadable is shown as it came
export function formatWeddingDate(weddingDate: string) {
  const [year, month, day] = weddingDate.split('-').map(Number)
  if (!year || !month || !day) return weddingDate
  return weddingDay.format(new Date(Date.UTC(year, month - 1, day)))
}

const NO_NAMES = 'Names not added yet'

// One option in the couple picker: "4 Dec 2027 · Nimali & Kasun". Date first, so a narrow
// select (phones) cuts off the end of the names, never the date; the full text shows below it
export function bookingCoupleLabel({ coupleNames, weddingDate }: BookingCouple) {
  return `${formatWeddingDate(weddingDate)} · ${coupleNamesText(coupleNames) ?? NO_NAMES}`
}

// The chosen couple in full, shown under the picker (a narrow select cuts its text off)
export function bookingCoupleSummary({ coupleNames, weddingDate }: BookingCouple) {
  return `${coupleNamesText(coupleNames) ?? NO_NAMES}, wedding on ${formatWeddingDate(weddingDate)}`
}
