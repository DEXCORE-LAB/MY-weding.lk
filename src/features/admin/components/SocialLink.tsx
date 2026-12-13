import { ExternalLink } from 'lucide-react'

// Only http(s) becomes a link; anything else is shown as plain text
function safeHttpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null
  } catch {
    return null
  }
}

// The vendor's social link, opened in a new tab without access to this page
export default function SocialLink({ href }: { href: string }) {
  const url = safeHttpUrl(href)
  if (!url) return <span className="break-all text-fg">{href}</span>

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="break-all text-fg-brand underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
    >
      {href}
      <ExternalLink className="ml-1 inline-block size-3.5 align-text-top" aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}
