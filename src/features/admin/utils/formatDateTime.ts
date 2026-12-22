// Instants from the backend, shown in the admin's own time zone
const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' })

// "12 Dec 2026"
export function formatDate(instant: string) {
  const date = new Date(instant)
  return Number.isNaN(date.getTime()) ? '—' : dateFormat.format(date)
}

// "12 Dec 2026, 14:05"
export function formatDateTime(instant: string) {
  const date = new Date(instant)
  return Number.isNaN(date.getTime()) ? '—' : dateTimeFormat.format(date)
}
