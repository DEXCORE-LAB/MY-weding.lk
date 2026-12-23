const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const dayFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })

// Short age for tight lists: "now", "8m", "3h", "2d", then "16 Dec"
export function formatAgo(instant: string) {
  const time = new Date(instant).getTime()
  if (Number.isNaN(time)) return '—'
  const age = Date.now() - time
  if (age < MINUTE) return 'now'
  if (age < HOUR) return `${Math.floor(age / MINUTE)}m`
  if (age < DAY) return `${Math.floor(age / HOUR)}h`
  if (age < 7 * DAY) return `${Math.floor(age / DAY)}d`
  return dayFormat.format(time)
}
