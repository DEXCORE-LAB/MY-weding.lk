import { useEffect, useRef } from 'react'

// Focuses the element once when it appears, if asked to (e.g. after switching views)
export function useFocusOnMount<T extends HTMLElement>(shouldFocus: boolean) {
  const ref = useRef<T>(null)

  useEffect(() => {
    if (shouldFocus) ref.current?.focus()
    // Only on mount: later prop changes must not steal focus
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return ref
}
