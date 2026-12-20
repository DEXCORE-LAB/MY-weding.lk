import { Link } from 'react-router'
import { ExternalLink } from 'lucide-react'
import { authLinkClasses } from './authLinkClasses'

// Opens in a new tab so a half-filled sign-up form isn't lost (Terms / Privacy links)
export default function NewTabLink({ to, children }: { to: string; children: string }) {
  return (
    <Link to={to} target="_blank" rel="noopener noreferrer" className={authLinkClasses}>
      {children}
      <ExternalLink className="ml-0.5 inline-block size-3.5 align-text-top" aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </Link>
  )
}
