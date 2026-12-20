import { useState } from 'react'
import { useMatch, useNavigate } from 'react-router'
import { MailWarning, X } from 'lucide-react'
import { ROUTES } from '../../constants/routes'
import { useAuth } from '../../hooks/useAuth'
import { useResendVerification } from '../../features/auth/hooks/useResendVerification'
import { savePendingVerification } from '../../features/auth/utils/pendingVerification'
import type { AuthUser } from '../../types/auth'
import Button from '../ui/Button'
import PageContainer from './PageContainer'

// Memory only: a reload clears it, and every login creates a new user object,
// so the reminder comes back after either
let dismissedUser: AuthUser | null = null

// SMW-51, code flow since SMW-93. Reminder for logged-in users who haven't verified yet
// (in practice couples: vendors can't log in before they're verified and approved)
export default function EmailVerificationBanner() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { resend, isSending } = useResendVerification()
  // Read on mount, so moving between public pages and the dashboard keeps it hidden
  const [dismissed, setDismissed] = useState(dismissedUser)
  // The code page is where the banner leads, so it would only repeat itself there
  const onCodePage = useMatch(ROUTES.VERIFY_EMAIL) !== null

  // null (unknown) counts as verified here, so a verified user never sees it by mistake
  if (!user || user.emailVerified !== false || dismissed === user || onCodePage) return null
  // Admins are seeded verified; this keeps the type to COUPLE | VENDOR
  if (user.role === 'ADMIN') return null
  const accountType = user.role

  const dismiss = () => {
    dismissedUser = user
    setDismissed(user)
  }

  // The code from sign-up has likely expired, so send a fresh one first. A 429 (cooldown or,
  // since SMW-106, rate limit) sends nothing, but the newest code may still work: go anyway,
  // with the backend's wait
  const enterCode = async () => {
    const result = await resend(user.email)
    if (result.status !== 'sent' && result.status !== 'cooldown') return
    // After a 429 no new code went out, so no new send time (expiry timer stays hidden)
    savePendingVerification(user.email, accountType, result.waitSeconds, result.status === 'sent')
    navigate(ROUTES.VERIFY_EMAIL)
  }

  return (
    // Not role="alert": it would be read out on every page load
    <section aria-label="Email verification" className="bg-warning-bg">
      <PageContainer className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2">
        <MailWarning className="size-5 shrink-0 text-warning" aria-hidden="true" />
        <p className="min-w-0 flex-1 text-body text-fg">
          <span className="font-semibold">Please verify your email.</span> We'll send a 6-digit
          code to <span className="font-medium break-all">{user.email}</span>.
        </p>
        <div className="flex items-center gap-2">
          <Button variant="outline" isLoading={isSending} onClick={() => void enterCode()}>
            Enter code
          </Button>
          <Button iconOnly variant="secondary" aria-label="Dismiss reminder" onClick={dismiss}>
            <X aria-hidden="true" />
          </Button>
        </div>
      </PageContainer>
    </section>
  )
}
