// Vendor-entered links: only http(s) becomes a link, so "javascript:..." never does
export function safeExternalUrl(raw: string | null) {
  const value = raw?.trim()
  if (!value) return undefined

  // "www.example.lk" -> "https://www.example.lk"
  const withScheme = /^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`
  try {
    const url = new URL(withScheme)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined
  } catch {
    return undefined
  }
}
