const dateTimeFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

// "23 Dec 2026, 14:05" in the user's own time zone
export function formatDateTime(instant: string) {
  const date = new Date(instant)
  return Number.isNaN(date.getTime()) ? '—' : dateTimeFormat.format(date)
}
