import axios from 'axios'

// Strip trailing slashes
const backendUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')

if (!backendUrl && import.meta.env.DEV) {
  console.warn('VITE_API_BASE_URL is not set. Copy .env.example to .env and fill it in.')
}

// Shared axios instance
// TODO(M1): add JWT + 401 handling
export const api = axios.create({
  baseURL: `${backendUrl}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})
