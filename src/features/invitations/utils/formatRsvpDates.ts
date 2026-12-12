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

// en-US gives "8:30 AM"
const timeFormat = new Intl.DateTimeFormat('en-US', { timeStyle: 'short', timeZone: 'UTC' })

// A real moment in time: show it in the guest's own time zone
const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'long',
  timeStyle: 'short',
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

// "08:30" -> "8:30 AM"; the date here is only a carrier for the time
export function formatTime(time: string) {
  return timeFormat.format(new Date(`2000-01-01T${time}:00Z`))
}

// "5 December 2026 at 16:00"
export function formatDateTime(isoDateTime: string) {
  return dateTimeFormat.format(new Date(isoDateTime))
}
