function plural(count: number, unit: string) {
  return `${count} ${unit}${count === 1 ? '' : 's'}`
}

// A wait in words for screen readers, said once (SMW-106): "42 seconds", "2 minutes",
// "about 23 hours". Rounded up, so it never promises less time than the real wait
export function formatWaitForSpeech(totalSeconds: number) {
  if (totalSeconds < 60) return plural(totalSeconds, 'second')
  if (totalSeconds < 3600) return plural(Math.ceil(totalSeconds / 60), 'minute')
  return `about ${plural(Math.ceil(totalSeconds / 3600), 'hour')}`
}
