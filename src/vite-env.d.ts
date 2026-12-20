/// <reference types="vite/client" />

// Keep in sync with .env.example
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_WS_URL: string
  readonly VITE_GOOGLE_CLIENT_ID: string
  // "true" shows the Email / Mobile switch on /verify-email (SMW-94); missing = off
  readonly VITE_SMS_VERIFICATION?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
