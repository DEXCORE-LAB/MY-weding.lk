import { ROUTES } from '../constants/routes'

// Pages that make no sense to come back to after logging in
const SKIP = new Set<string>([
  ROUTES.LOGIN,
  ROUTES.REGISTER,
  ROUTES.REGISTER_COUPLE,
  ROUTES.REGISTER_VENDOR,
  ROUTES.REGISTER_VENDOR_APPLICATION,
])

// Returns the path if it's on this site, else null. Stops ?redirect=//evil.com style
// open redirects: "/couple/tasks" is fine; "//evil.com", "/\evil.com", "https://…" are not
export function safeRedirect(value: string | null | undefined) {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return null
  }

  try {
    // The browser's own parser has the final say (it also strips tabs and newlines)
    const url = new URL(value, window.location.origin)
    if (url.origin !== window.location.origin || SKIP.has(url.pathname)) return null
    return url.pathname + url.search + url.hash
  } catch {
    return null
  }
}
