import { useEffect, useState } from 'react'

// Whole seconds until `target` (ms timestamp), rounded up, never below 0. Re-renders while
// counting down and stops at 0. Give the component a `key` of the target, so a new
// target starts from a fresh clock reading instead of the last tick
export function useSecondsLeft(target: number) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (Date.now() >= target) return
    const interval = window.setInterval(() => {
      const current = Date.now()
      setNow(current)
      if (current >= target) window.clearInterval(interval)
    }, 500)
    return () => window.clearInterval(interval)
  }, [target])

  return Math.max(0, Math.ceil((target - now) / 1000))
}
