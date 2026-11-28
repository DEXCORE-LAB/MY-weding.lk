// The access token lives in memory only (never localStorage), so a reload loses it
// and AuthProvider gets a new one from /auth/refresh
let accessToken: string | null = null
const listeners = new Set<() => void>()

export function getAccessToken() {
  return accessToken
}

export function setAccessToken(token: string | null) {
  accessToken = token
  listeners.forEach((listener) => listener())
}

// For useSyncExternalStore in AuthProvider
export function subscribeAccessToken(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
