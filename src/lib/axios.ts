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

// TODO(M1): on 401, refresh once and retry (SMW-49 step 2)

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
