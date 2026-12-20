// Seconds as "m:ss" (0:42), or "mm:ss" (04:32) with padMinutes.
// From 1 hour: "h:mm:ss" (1:05:00), for long rate limits (SMW-106)
export function formatCountdown(totalSeconds: number, padMinutes = false) {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const ss = String(seconds).padStart(2, '0')
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, '0')}:${ss}`
  const mm = padMinutes ? String(minutes).padStart(2, '0') : String(minutes)
  return `${mm}:${ss}`
}
