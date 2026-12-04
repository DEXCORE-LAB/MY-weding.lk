import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ArrowLeft, MailCheck } from 'lucide-react'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import Loader from '../../../components/ui/Loader'
import FormAlert from '../../../components/form/FormAlert'
import AuthCard from '../components/AuthCard'
import { authLinkClasses } from '../components/authLinkClasses'
import { verifyEmail } from '../api/authApi'
import { useResendVerification } from '../hooks/useResendVerification'

// Same text as the backend; also used for a missing token
const INVALID_LINK = 'This verification link is invalid or has expired.'

type Outcome = 'verified' | 'invalid'

// SMW-51. Opened from the email link: /verify-email?token=...
// Verifies only on a button click: mail scanners open links, and a scanner
// must not verify an account by just loading the page
export default function VerifyEmailPage() {
  const token = useSearchParams()[0].get('token')?.trim() ?? ''
  const { user, refreshUser } = useAuth()
  const { resend, isSending } = useResendVerification()

  // Kept per token, so opening a newer link in this tab shows the button again
  const [result, setResult] = useState<{ token: string; outcome: Outcome } | null>(null)
  const outcome: Outcome | null =
    token === '' ? 'invalid' : result?.token === token ? result.outcome : null

  const [isVerifying, setIsVerifying] = useState(false)
  const verifyingRef = useRef(false)
  const [formError, setFormError] = useState<string | null>(null)
  const resultRef = useRef<HTMLDivElement>(null)

  // Invalid view + logged in but emailVerified unknown: ask /me before picking
  // "Send a new link" or "already verified". The ref stops StrictMode's second run
  const needsUserCheck = outcome === 'invalid' && user?.emailVerified === null
  const [userChecked, setUserChecked] = useState(false)
  const userCheckStarted = useRef(false)

  useEffect(() => {
    if (!needsUserCheck || userCheckStarted.current) return
    userCheckStarted.current = true
    refreshUser().finally(() => setUserChecked(true))
  }, [needsUserCheck, refreshUser])

  // The button disappears after a result, so move focus to the message
  useEffect(() => {
    if (result) resultRef.current?.focus()
  }, [result])

  const onVerify = async () => {
    if (verifyingRef.current) return
    verifyingRef.current = true
    setIsVerifying(true)
    setFormError(null)
    try {
      await verifyEmail({ token })
      // Wait for it, so the reminder banner is already gone on the next page
      await refreshUser()
      setResult({ token, outcome: 'verified' })
    } catch (error) {
      // 400 = bad, used or expired link, or a disabled account
      if (getErrorStatus(error) === 400) setResult({ token, outcome: 'invalid' })
      else setFormError(getErrorMessage(error))
    } finally {
      verifyingRef.current = false
      setIsVerifying(false)
    }
  }

  const footer = (
    <Link to={ROUTES.HOME} className={`inline-flex items-center gap-1.5 ${authLinkClasses}`}>
      <ArrowLeft className="size-4" aria-hidden="true" />
      Back to home
    </Link>
  )

  const dashboardLink = user && (
    <ButtonLink to={ROUTES.dashboardFor(user.role)} variant="gradient" fullWidth>
      Go to my dashboard
    </ButtonLink>
  )

  if (outcome === 'verified') {
    return (
      <AuthCard
        icon={MailCheck}
        title="Email verified"
        description="Thanks for confirming your email address."
        footer={footer}
      >
        <div ref={resultRef} tabIndex={-1} className="flex flex-col gap-5 outline-none">
          <FormAlert variant="success">Your email is verified.</FormAlert>
          {dashboardLink ?? (
            <ButtonLink to={ROUTES.LOGIN} variant="gradient" fullWidth>
              Log in
            </ButtonLink>
          )}
        </div>
      </AuthCard>
    )
  }

  if (outcome === 'invalid') {
    let action: ReactNode
    if (!user) {
      action = (
        <ButtonLink to={ROUTES.LOGIN} variant="gradient" fullWidth>
          Log in to get a new link
        </ButtonLink>
      )
    } else if (user.emailVerified === true) {
      action = (
        <>
          <p className="text-body text-fg">Your email is already verified.</p>
          {dashboardLink}
        </>
      )
    } else if (user.emailVerified === null && !userChecked) {
      action = <Loader size="sm" label="Checking your account…" showLabel />
    } else {
      // Unverified, or still unknown because /me failed: offering a link is the safe choice
      action = (
        <Button variant="gradient" fullWidth isLoading={isSending} onClick={resend}>
          Send a new link
        </Button>
      )
    }

    return (
      <AuthCard
        icon={MailCheck}
        title="This link can't be used"
        description="Verification links work once and expire after 24 hours."
        footer={footer}
      >
        <div ref={resultRef} tabIndex={-1} className="flex flex-col gap-5 outline-none">
          <FormAlert>{INVALID_LINK}</FormAlert>
          {action}
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      icon={MailCheck}
      title="Verify your email"
      description="Click the button to confirm this is your email address."
      footer={footer}
    >
      <div className="flex flex-col gap-5">
        {formError && <FormAlert>{formError}</FormAlert>}
        <Button variant="gradient" fullWidth isLoading={isVerifying} onClick={onVerify}>
          Verify my email
        </Button>
      </div>
    </AuthCard>
  )
}
