// Edits reset each calendar month in Sri Lanka time (backend: Asia/Colombo)
const colomboMonth = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Colombo',
  year: 'numeric',
  month: 'numeric',
})

const longDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

// The 1st of next month in Asia/Colombo, e.g. "1 February 2027". Worked out from now,
// so it's right in any month and in any time zone the browser is in
export function nextEditDate(now = new Date()) {
  const parts = colomboMonth.formatToParts(now)
  const year = Number(parts.find((part) => part.type === 'year')?.value)
  // 1 to 12
  const month = Number(parts.find((part) => part.type === 'month')?.value)
  // Date.UTC months are 0-based, so `month` is already next month; 12 rolls into January
  const first = new Date(Date.UTC(month === 12 ? year + 1 : year, month % 12, 1))
  return longDate.format(first)
}
