import { useEffect } from 'react'
import { useLocation } from 'react-router'

// ScrollRestoration scrolls to the #hash target; this moves keyboard focus there too
export function useFocusHashTarget() {
  const { hash, key } = useLocation()

  // key changes on every navigation, so clicking the same link twice still works
  useEffect(() => {
    if (!hash) return
    let id: string
    try {
      id = decodeURIComponent(hash.slice(1))
    } catch {
      return
    }
    document.getElementById(id)?.focus({ preventScroll: true })
  }, [hash, key])
}
