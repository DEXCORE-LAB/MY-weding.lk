// Seconds as "m:ss" (0:42), or "mm:ss" (04:32) with padMinutes
export function formatCountdown(totalSeconds: number, padMinutes = false) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  const mm = padMinutes ? String(minutes).padStart(2, '0') : String(minutes)
  return `${mm}:${String(seconds).padStart(2, '0')}`
}
