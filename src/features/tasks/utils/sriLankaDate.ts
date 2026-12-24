const DAY_MS = 24 * 60 * 60 * 1000

const parts = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Colombo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

// Today as yyyy-mm-dd in Sri Lanka, wherever the couple is
export function todayInSriLanka(now = new Date()) {
  const [day, month, year] = parts.format(now).split('/')
  return `${year}-${month}-${day}`
}

// Whole days from today to a yyyy-mm-dd date: 0 = today, below 0 = already passed.
// The one place for the wedding countdown and overdue tasks
export function daysUntil(date: string, now = new Date()) {
  return Math.round((Date.parse(date) - Date.parse(todayInSriLanka(now))) / DAY_MS)
}
