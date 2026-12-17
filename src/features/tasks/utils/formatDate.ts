// yyyy-mm-dd is a calendar date, so format it in UTC or it can shift by a day
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })

// "2027-02-14" -> "14 Feb 2027"
export function formatDate(date: string) {
  const parsed = new Date(`${date}T00:00:00Z`)
  return Number.isNaN(parsed.getTime()) ? '—' : dateFormat.format(parsed)
}
