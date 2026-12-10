import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowLeft, MailCheck } from 'lucide-react'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { notify } from '../../../lib/notify'
import ButtonLink from '../../../components/ui/ButtonLink'
import Button from '../../../components/ui/Button'
import FormAlert from '../../../components/form/FormAlert'
import AuthSplitCard from '../components/AuthSplitCard'
import VerifyCodeForm from '../components/VerifyCodeForm'
import VerifyEmailAddressForm from '../components/VerifyEmailAddressForm'
import { authLinkClasses } from '../components/authLinkClasses'
import type { AccountType, VerifyEmailResponse } from '../types/auth'
import { clearPendingVerification, getPendingVerification } from '../utils/pendingVerification'
import { saveVendorApplicationToken } from '../utils/vendorApplicationToken'
import couplePhoto from '../../../assets/auth/verify-couple.jpg'
import vendorPhoto from '../../../assets/auth/verify-vendor.jpg'

// On the photo (desktop only). Not "two-step": we only verify the email
const PHOTO_TITLE = 'Your account is protected.'
const PHOTO_TEXT = 'Email verification keeps your plans, payments and messages safe.'

const backHome = (
  <Link to={ROUTES.HOME} className={`inline-flex items-center gap-1.5 ${authLinkClasses}`}>
    <ArrowLeft className="size-4" aria-hidden="true" />
    Back to home
  </Link>
)

// The form disappears in these views, so focus moves to the message
function ResultView({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => ref.current?.focus(), [])
  return (
    <div ref={ref} tabIndex={-1} className="flex flex-col gap-5 outline-none">
      {children}
    </div>
  )
}

// SMW-93. Enter the 6-digit code from the email. Opened right after Register (email in
// sessionStorage, so a refresh keeps it), from the banner when logged in, or directly
// (then it asks for the email first)
export default function VerifyEmailPage() {
  const { user, refreshUser } = useAuth()
  const navigate = useNavigate()
  // Read once: success clears it, and we leave the page right after
  const [pending] = useState(getPendingVerification)
  const [typedEmail, setTypedEmail] = useState<string | null>(null)
  // "Use a different email": back to the email form, keeping what they typed
  const [changingEmail, setChangingEmail] = useState(false)
  const [vendorAlreadyVerified, setVendorAlreadyVerified] = useState(false)

  // Logged in and not known to be verified: their own email (null = unknown, so allow it)
  const sessionEmail = user && user.emailVerified !== true ? user.email : null
  const email = pending?.email ?? sessionEmail ?? (changingEmail ? null : typedEmail)
  const accountType: AccountType | undefined =
    pending?.accountType ??
    (sessionEmail && user && user.role !== 'ADMIN' ? user.role : undefined)

  // Unknown account type → the couple photo
  const photo = accountType === 'VENDOR' ? vendorPhoto : couplePhoto

  const handleVerified = async (result: VerifyEmailResponse | null) => {
    if (!email) return
    // Only a vendor whose code was right gets a token
    if (result) {
      saveVendorApplicationToken(result.applicationToken, result.expiresIn)
      clearPendingVerification()
      navigate(ROUTES.REGISTER_VENDOR_APPLICATION, { replace: true })
      return
    }
    clearPendingVerification()
    // 204 for a vendor = verified earlier, so no new token: they have to register again
    if (accountType === 'VENDOR') {
      setVendorAlreadyVerified(true)
      return
    }
    if (user && user.email.toLowerCase() === email.toLowerCase()) {
      // So the banner is gone on the dashboard
      await refreshUser()
      notify.success('Your email is verified.')
      navigate(ROUTES.dashboardFor(user.role), { replace: true })
      return
    }
    // Login reads this state: email filled in + a success message. Kept out of the URL
    navigate(ROUTES.LOGIN, { replace: true, state: { email, emailVerified: true } })
  }

  if (vendorAlreadyVerified) {
    return (
      <AuthSplitCard
        icon={MailCheck}
        image={photo}
        imageTitle={PHOTO_TITLE}
        imageText={PHOTO_TEXT}
        title="Email already verified"
        description="This email was verified earlier."
        footer={backHome}
      >
        <ResultView>
          <FormAlert variant="success">
            Your email is already verified. Register again with this email to continue.
          </FormAlert>
          <ButtonLink to={ROUTES.REGISTER_VENDOR} variant="gradient" fullWidth>
            Register again
          </ButtonLink>
        </ResultView>
      </AuthSplitCard>
    )
  }

  // Logged in, already verified, nothing waiting: nothing to do here
  if (!pending && user?.emailVerified === true) {
    return (
      <AuthSplitCard
        icon={MailCheck}
        image={photo}
        imageTitle={PHOTO_TITLE}
        imageText={PHOTO_TEXT}
        title="Email already verified"
        description={
          <>
            <span className="font-semibold break-all text-fg">{user.email}</span> is verified.
          </>
        }
        footer={backHome}
      >
        <ButtonLink to={ROUTES.dashboardFor(user.role)} variant="gradient" fullWidth>
          Go to my dashboard
        </ButtonLink>
      </AuthSplitCard>
    )
  }

  if (!email) {
    return (
      <AuthSplitCard
        icon={MailCheck}
        image={photo}
        imageTitle={PHOTO_TITLE}
        imageText={PHOTO_TEXT}
        title="Verify your email"
        description="Enter the email you registered with, then the 6-digit code we sent to it."
        footer={backHome}
      >
        <VerifyEmailAddressForm
          defaultEmail={typedEmail ?? ''}
          onSubmit={(value) => {
            setTypedEmail(value)
            setChangingEmail(false)
          }}
        />
      </AuthSplitCard>
    )
  }

  return (
    <AuthSplitCard
      icon={MailCheck}
        image={photo}
        imageTitle={PHOTO_TITLE}
        imageText={PHOTO_TEXT}
      title="Check your email"
      description={
        <>
          We sent a 6-digit code to{' '}
          <span className="font-semibold break-all text-fg">{email}</span>. It can take a
          minute, so check your spam folder too.
        </>
      }
      footer={backHome}
    >
      {/* key: a different email starts a fresh form (no old errors or lock) */}
      <VerifyCodeForm
        key={email}
        email={email}
        resendAvailableAt={pending?.email === email ? pending.resendAvailableAt : undefined}
        onVerified={handleVerified}
      />

      {pending && (
        <p className="mt-5 text-center text-body text-fg-secondary">
          Wrong email?{' '}
          <Link
            to={pending.accountType === 'VENDOR' ? ROUTES.REGISTER_VENDOR : ROUTES.REGISTER_COUPLE}
            className={authLinkClasses}
          >
            Register again
          </Link>
        </p>
      )}
      {!pending && !sessionEmail && (
        <Button variant="secondary" fullWidth className="mt-3" onClick={() => setChangingEmail(true)}>
          Use a different email
        </Button>
      )}
    </AuthSplitCard>
  )
}
