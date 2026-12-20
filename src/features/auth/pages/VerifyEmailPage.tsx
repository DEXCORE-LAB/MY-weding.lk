import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowLeft, Mail, MailCheck, Smartphone } from 'lucide-react'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { notify } from '../../../lib/notify'
import ButtonLink from '../../../components/ui/ButtonLink'
import Button from '../../../components/ui/Button'
import FormAlert from '../../../components/form/FormAlert'
import AuthSplitCard from '../components/AuthSplitCard'
import AuthCardHeader from '../components/AuthCardHeader'
import VerifyCodeForm from '../components/VerifyCodeForm'
import VerifyEmailAddressForm from '../components/VerifyEmailAddressForm'
import VerificationMethodToggle, {
  SMS_VERIFICATION_ENABLED,
  type VerificationMethod,
} from '../components/VerificationMethodToggle'
import { authLinkClasses } from '../components/authLinkClasses'
import type { AccountType, VerifyEmailResponse } from '../types/auth'
import { clearPendingVerification, getPendingVerification } from '../utils/pendingVerification'
import { saveVendorApplicationToken } from '../utils/vendorApplicationToken'
import { formatPhone } from '../utils/formatPhone'
import { cn } from '../../../utils/cn'
import couplePhoto from '../../../assets/auth/auth-verify-email.webp'
import vendorPhoto from '../../../assets/auth/verify-vendor.jpg'

// On the photo (desktop only). Not "two-step": we only verify the email
const PHOTO_TITLE = 'Your account is protected.'
const PHOTO_TEXT = 'Email verification keeps your plans, payments and messages safe.'

function BackLink({ to, children }: { to: string; children: string }) {
  return (
    <Link to={to} className={`inline-flex items-center gap-1.5 ${authLinkClasses}`}>
      <ArrowLeft className="size-4" aria-hidden="true" />
      {children}
    </Link>
  )
}

const backHome = <BackLink to={ROUTES.HOME}>Back to home</BackLink>

// Unknown type (came from login) → the role chooser
function signUpRoute(accountType: AccountType | null) {
  if (accountType === 'VENDOR') return ROUTES.REGISTER_VENDOR
  if (accountType === 'COUPLE') return ROUTES.REGISTER_COUPLE
  return ROUTES.REGISTER
}

// Both views in one grid cell, so the card keeps the taller one's height and switching
// doesn't move the footer. The inactive one keeps its space but can't be seen, focused or read
function SameCell({ showSecond, first, second }: {
  showSecond: boolean
  first: ReactNode
  second: ReactNode
}) {
  return (
    <div className="grid">
      <div className={cn('col-start-1 row-start-1', showSecond && 'invisible')} inert={showSecond}>
        {first}
      </div>
      <div className={cn('col-start-1 row-start-1', !showSecond && 'invisible')} inert={!showSecond}>
        {second}
      </div>
    </div>
  )
}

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
  // Only switchable when VITE_SMS_VERIFICATION is "true" and a phone is stored
  const [method, setMethod] = useState<VerificationMethod>('EMAIL')

  // Logged in and not known to be verified: their own email (null = unknown, so allow it)
  const sessionEmail = user && user.emailVerified !== true ? user.email : null
  const email = pending?.email ?? sessionEmail ?? (changingEmail ? null : typedEmail)
  const accountType: AccountType | undefined =
    pending?.accountType ??
    (sessionEmail && user && user.role !== 'ADMIN' ? user.role : undefined)

  // Unknown account type → the couple photo (cropped like the couple register page)
  const photo =
    accountType === 'VENDOR'
      ? { image: vendorPhoto }
      : { image: couplePhoto, imagePosition: 'center 30%' }
  const photoProps = { ...photo, imageTitle: PHOTO_TITLE, imageText: PHOTO_TEXT }

  // Couples who signed up in this tab (phone stored); not login, typed emails or vendors
  const smsPhone =
    SMS_VERIFICATION_ENABLED && pending?.accountType === 'COUPLE' ? pending.phone : undefined
  const showSms = smsPhone !== undefined && method === 'SMS'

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
        {...photoProps}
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
        {...photoProps}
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
        icon={Mail}
        {...photoProps}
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

  const emailDescription = (
    <>
      We sent a 6-digit code to{' '}
      <span className="font-semibold break-all text-fg">{email}</span>. Enter it below to
      continue. It can take a minute, so check your spam folder too.
    </>
  )

  // Email from sign-up: back to that form (fixes a mistyped email or phone)
  const footer = pending ? (
    <BackLink to={signUpRoute(pending.accountType)}>Back to sign up</BackLink>
  ) : (
    backHome
  )

  const emailForm = (
    <>
      {/* key: a different email starts a fresh form (no old errors or lock) */}
      <VerifyCodeForm
        key={email}
        email={email}
        resendAvailableAt={pending?.email === email ? pending.resendAvailableAt : undefined}
        codeSentAt={pending?.email === email ? pending.codeSentAt : undefined}
        onVerified={handleVerified}
      />

      {!pending && !sessionEmail && (
        <Button
          variant="secondary"
          fullWidth
          className="mt-3"
          onClick={() => setChangingEmail(true)}
        >
          Use a different email
        </Button>
      )}
    </>
  )

  // Flag off or no stored phone: the email view only, as before SMS existed
  if (smsPhone === undefined) {
    return (
      <AuthSplitCard
        {...photoProps}
        icon={Mail}
        title="Verify your email"
        description={emailDescription}
        footer={footer}
      >
        {emailForm}
      </AuthSplitCard>
    )
  }

  // Both views mounted from the start (nothing is sent until "Send code"), each header and form
  // stacked with its twin. The toggle sits between them, outside both, so it keeps the focus
  return (
    // Same photo and text for both methods: only the form side changes
    <AuthSplitCard {...photoProps} footer={footer}>
      <SameCell
        showSecond={showSms}
        first={<AuthCardHeader icon={Mail} title="Verify your email" description={emailDescription} />}
        second={
          <AuthCardHeader
            icon={Smartphone}
            title="Verify your phone"
            description={
              <>
                We send the 6-digit code by SMS to{' '}
                <span className="font-semibold whitespace-nowrap text-fg">
                  {formatPhone(smsPhone)}
                </span>
                . Enter it below to continue.
              </>
            }
          />
        }
      />

      <VerificationMethodToggle value={method} onChange={setMethod} className="mb-5" />

      <SameCell
        showSecond={showSms}
        first={emailForm}
        second={
          <VerifyCodeForm
            email={email}
            method="SMS"
            resendAvailableAt={pending?.sms?.resendAvailableAt}
            codeSentAt={pending?.sms?.codeSentAt}
            needsFirstSend={!pending?.sms}
            // The email form has the autofocus
            autoFocusCode={false}
            onVerified={handleVerified}
          />
        }
      />
    </AuthSplitCard>
  )
}
