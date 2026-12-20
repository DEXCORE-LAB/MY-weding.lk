import { useEffect, useRef, useState } from 'react'

// Whole seconds until `target` (ms timestamp), rounded up, never below 0. Re-renders while
// counting down and stops at 0. Give the component a `key` of the target, so a new
// target starts from a fresh clock reading instead of the last tick.
// onDone runs once when a running countdown reaches 0 (not when it was over at mount)
export function useSecondsLeft(target: number, onDone?: () => void) {
  const [now, setNow] = useState(() => Date.now())
  const onDoneRef = useRef(onDone)

  useEffect(() => {
    onDoneRef.current = onDone
  })

  useEffect(() => {
    if (Date.now() >= target) return
    const interval = window.setInterval(() => {
      const current = Date.now()
      setNow(current)
      if (current >= target) {
        window.clearInterval(interval)
        onDoneRef.current?.()
      }
    }, 500)
    return () => window.clearInterval(interval)
  }, [target])

  return Math.max(0, Math.ceil((target - now) / 1000))
}
