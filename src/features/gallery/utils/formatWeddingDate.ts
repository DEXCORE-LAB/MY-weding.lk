// yyyy-mm-dd is a calendar date, so format it in UTC or it can shift by a day
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })

// "30 Jan 2026"
export function formatWeddingDate(date: string) {
  return dateFormat.format(new Date(`${date}T00:00:00Z`))
}
