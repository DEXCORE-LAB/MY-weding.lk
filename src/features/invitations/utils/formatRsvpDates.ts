// yyyy-mm-dd is a calendar date, so format it in UTC or it can shift by a day
const dateOnlyFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

const dayMonthYearFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

const weekdayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' })

// A real moment in time: always shown in Sri Lanka time, wherever the guest is
const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'long',
  timeStyle: 'short',
  timeZone: 'Asia/Colombo',
})

// "Saturday 20 March 2027"
export function formatDateOnly(date: string) {
  return dateOnlyFormat.format(new Date(`${date}T00:00:00Z`))
}

// "20 March 2027"
export function formatDayMonthYear(date: string) {
  return dayMonthYearFormat.format(new Date(`${date}T00:00:00Z`))
}

// "Saturday"
export function formatWeekday(date: string) {
  return weekdayFormat.format(new Date(`${date}T00:00:00Z`))
}

// "5 December 2026 at 16:00" (Sri Lanka time)
export function formatDateTime(isoDateTime: string) {
  return dateTimeFormat.format(new Date(isoDateTime))
}
