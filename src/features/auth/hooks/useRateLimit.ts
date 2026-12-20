import { useCallback, useState } from 'react'
import { getRateLimit } from '../utils/getRateLimit'
import { formatWaitForSpeech } from '../utils/formatWaitForSpeech'

type ActiveRateLimit = {
  // ms timestamp the wait ends; null = no Retry-After, show the message without blocking
  until: number | null
  message: string
}

// Outside the hook: the hooks lint reads Date.now() in a callback as a render call
function msFromNow(seconds: number) {
  return Date.now() + seconds * 1000
}

// SMW-106. One rate limit per form. Put handleError first in the submit's catch, call
// clear() when a submit starts, disable the submit button while isBlocked, and render
// <RateLimitAlert rateLimit={…} /> just above the button
export function useRateLimit() {
  const [limit, setLimit] = useState<ActiveRateLimit | null>(null)
  // For the screen-reader status: set once per 429 and once when the wait ends,
  // never on each tick
  const [announcement, setAnnouncement] = useState('')

  // true if the error was a rate limit (now shown), else false
  const handleError = useCallback((error: unknown) => {
    const found = getRateLimit(error)
    if (!found) return false
    if (found.waitSeconds === null) {
      setLimit({ until: null, message: found.message })
      setAnnouncement(found.message)
    } else {
      setLimit({ until: msFromNow(found.waitSeconds), message: found.message })
      setAnnouncement(
        `Too many attempts. Please try again in ${formatWaitForSpeech(found.waitSeconds)}.`,
      )
    }
    return true
  }, [])

  const clear = useCallback(() => {
    setLimit(null)
    setAnnouncement('')
  }, [])

  // The countdown reached 0 (called by RateLimitAlert)
  const finish = useCallback(() => {
    setLimit(null)
    setAnnouncement('You can try again now.')
  }, [])

  return {
    limit,
    announcement,
    isBlocked: limit !== null && limit.until !== null,
    handleError,
    clear,
    finish,
  }
}

export type RateLimitControl = ReturnType<typeof useRateLimit>
