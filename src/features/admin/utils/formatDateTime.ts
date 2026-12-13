// Instants from the backend, shown in the admin's own time zone
const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

// "12 Dec 2026, 14:05"
export function formatDateTime(instant: string) {
  const date = new Date(instant)
  return Number.isNaN(date.getTime()) ? '—' : dateTimeFormat.format(date)
}
