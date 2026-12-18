import axios from 'axios'
import { getAccessToken, setAccessToken } from './accessToken'
import type { AccessTokenResponse } from '../types/auth'

// Strip trailing slashes
const backendUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')

if (!backendUrl && import.meta.env.DEV) {
  console.warn('VITE_API_BASE_URL is not set. Copy .env.example to .env and fill it in.')
}

// Shared axios instance
export const api = axios.create({
  baseURL: `${backendUrl}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  // Sends the httpOnly refresh cookie to /auth/*
  withCredentials: true,
})

// Add the access token to every request while logged in
api.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

declare module 'axios' {
  interface InternalAxiosRequestConfig {
    // Set after one 401 retry, so a request is never retried twice
    _retried?: boolean
  }
}

// These must never trigger a refresh (a 401 here means wrong password, bad cookie…).
// /vendor-applications is public: its 401 means a bad application token, not an expired
// login, so a logged-in tab must not refresh (and maybe log out) because of it
const NO_REFRESH_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout',
  '/vendor-applications',
]

function isNoRefreshPath(url?: string) {
  return url !== undefined && NO_REFRESH_PATHS.some((path) => url.startsWith(path))
}

let sessionExpiredHandler: (() => void) | null = null

// AuthProvider sets this to log the user out when a refresh fails
export function setSessionExpiredHandler(handler: (() => void) | null) {
  sessionExpiredHandler = handler
}

// The last failed refresh we reported, so 5 queued requests show one "expired" message
let reportedRefresh: Promise<string> | null = null

// Logs the user out once per failed refresh, however many callers waited on it
function reportExpired(refreshing: Promise<string>) {
  if (reportedRefresh !== refreshing) {
    reportedRefresh = refreshing
    sessionExpiredHandler?.()
  }
}

// 401 = access token expired: refresh once, then retry the request with the new token
api.interceptors.response.use(undefined, async (error: unknown) => {
  if (!axios.isAxiosError(error) || error.response?.status !== 401 || !error.config) throw error

  const config = error.config
  const sentAuth = config.headers.Authorization
  // No token sent = not logged in, nothing to refresh
  if (config._retried || isNoRefreshPath(config.url) || !sentAuth) throw error
  config._retried = true

  // Another request already refreshed while this one was on its way
  const current = getAccessToken()
  if (current && sentAuth !== `Bearer ${current}`) return api(config)

  // Every 401 that arrives meanwhile waits on this same refresh
  const refreshing = refreshSession()
  try {
    await refreshing
  } catch {
    reportExpired(refreshing)
    throw error
  }
  return api(config)
})

// For code that refreshes on its own (e.g. before compare): a failed refresh logs out
// the same way as one started by a 401. Shares the running refresh, if there is one
export async function refreshSessionOrExpire() {
  const refreshing = refreshSession()
  try {
    return await refreshing
  } catch (error) {
    reportExpired(refreshing)
    throw error
  }
}

let refreshPromise: Promise<string> | null = null

// Only one refresh at a time: the backend rotates the cookie and treats a reused one as
// theft, so parallel calls (or StrictMode running effects twice) all share this promise
export function refreshSession() {
  refreshPromise ??= api
    .post<AccessTokenResponse>('/auth/refresh')
    .then(({ data }) => {
      setAccessToken(data.accessToken)
      return data.accessToken
    })
    .catch((error: unknown) => {
      setAccessToken(null)
      throw error
    })
    .finally(() => {
      refreshPromise = null
    })

  return refreshPromise
}
