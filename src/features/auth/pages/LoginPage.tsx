import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft } from 'lucide-react'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { safeRedirect } from '../../../utils/safeRedirect'
import Button from '../../../components/ui/Button'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import PasswordInput from '../../../components/form/PasswordInput'
import AuthSplitCard from '../components/AuthSplitCard'
import GoogleLoginButton from '../components/GoogleLoginButton'
import RateLimitAlert from '../components/RateLimitAlert'
import { authLinkClasses } from '../components/authLinkClasses'
import { AUTH_ERROR_CODES } from '../constants/authErrorCodes'
import { useRateLimit } from '../hooks/useRateLimit'
import { useResendVerification } from '../hooks/useResendVerification'
import { loginSchema, type LoginFormValues } from '../schemas/loginSchema'
import { savePendingVerification } from '../utils/pendingVerification'
import loginPhoto from '../../../assets/auth/login.webp'

// Black underlined links, as in Figma
const linkClasses =
  'font-semibold text-fg underline underline-offset-4 hover:text-fg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary'

// The code page sends { email, emailVerified } in the navigation state (kept out of the URL)
function readLoginState(state: unknown) {
  if (typeof state !== 'object' || state === null) return { email: '', emailVerified: false }
  return {
    email: 'email' in state && typeof state.email === 'string' ? state.email : '',
    emailVerified: 'emailVerified' in state && state.emailVerified === true,
  }
}

const registerAgain = (
  <Link to={ROUTES.REGISTER_VENDOR} className={authLinkClasses}>
    Register again
  </Link>
)

const PENDING_REVIEW = "Your application is under review. We'll email you when it's decided."

// 403 for a vendor who has to register again (SMW-90). Our own text, picked by code
function vendorBlockMessage(code: string | undefined): ReactNode {
  switch (code) {
    case AUTH_ERROR_CODES.VENDOR_REGISTRATION_INCOMPLETE:
      return <>Your vendor registration isn't finished. {registerAgain} with this email to continue.</>
    case AUTH_ERROR_CODES.VENDOR_REJECTED:
      return (
        <>
          Your application was not approved. Check your email for the reasons, then{' '}
          {registerAgain} to re-apply.
        </>
      )
    default:
      return null
  }
}

// SMW-49
export default function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const { resend } = useResendVerification()
  // 429 on /auth/login itself (SMW-106); the auto-resend's 429s are handled by the hook
  const rateLimit = useRateLimit()
  const [searchParams] = useSearchParams()
  const redirect = safeRedirect(searchParams.get('redirect'))
  const { email: prefilledEmail, emailVerified } = readLoginState(useLocation().state)
  // ReactNode: the vendor messages carry a link
  const [formError, setFormError] = useState<ReactNode>(null)
  // Not an error, e.g. "under review" (SMW-93)
  const [formInfo, setFormInfo] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: prefilledEmail, password: '' },
  })

  // Coming from the code page: email is filled in, so start on the password
  useEffect(() => {
    if (prefilledEmail) setFocus('password')
  }, [prefilledEmail, setFocus])

  // Logged in (also right after a successful submit): go back where they came from,
  // else to their own dashboard. ProtectedRoute bounces a redirect to another role's area
  if (user) return <Navigate to={redirect ?? ROUTES.dashboardFor(user.role)} replace />

  // SMW-94: right password, email not verified yet. Send a fresh code (the sign-up one has
  // likely expired) and open the code page whatever happens; the hook shows the toasts
  const goVerifyEmail = async (email: string) => {
    const result = await resend(email)
    if (result.status === 'sent') {
      savePendingVerification(email, null, result.waitSeconds)
    } else if (result.status === 'cooldown') {
      // 429 RESEND_COOLDOWN or RATE_LIMIT_EXCEEDED (SMW-106): no new code went out, so
      // countdown from Retry-After (a longer stored wait is kept), no new send time
      savePendingVerification(email, null, result.waitSeconds, false)
    } else {
      // Not sent: "Resend code" is available right away
      savePendingVerification(email, null, 0, false)
    }
    navigate(ROUTES.VERIFY_EMAIL)
  }

  const onSubmit = async (values: LoginFormValues) => {
    if (rateLimit.isBlocked) return
    setFormError(null)
    setFormInfo(null)
    rateLimit.clear()
    try {
      await login(values)
    } catch (error) {
      if (rateLimit.handleError(error)) return
      const status = getErrorStatus(error)
      if (status === 401) setFormError('Invalid email or password')
      else if (getErrorCode(error) === AUTH_ERROR_CODES.EMAIL_NOT_VERIFIED) {
        await goVerifyEmail(values.email)
      } else if (getErrorCode(error) === AUTH_ERROR_CODES.VENDOR_PENDING_REVIEW) {
        setFormInfo(PENDING_REVIEW)
      } else if (status === 403) {
        // A vendor code, else the only other 403: a disabled account
        setFormError(
          vendorBlockMessage(getErrorCode(error)) ??
            'This account has been disabled. Contact us if you think this is a mistake.',
        )
      } else if (!applyFieldErrors(error, setError, ['email', 'password'])) {
        setFormError(getErrorMessage(error))
      }
    }
  }

  return (
    <AuthSplitCard
      wide
      image={loginPhoto}
      imagePosition="center 30%"
      imageTitle="Plan beautifully. Celebrate together."
      imageText="Pick up right where you left off — vendors, budget and bookings, all in one place."
    >
      <div className="mx-auto flex w-full max-w-md flex-col gap-5">
        <div className="flex flex-col gap-2 text-center">
          <h1 className="text-h1 text-fg">Welcome back</h1>
          <p className="text-body-lg text-fg">Log in to continue planning your dream wedding.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
          {formError && <FormAlert>{formError}</FormAlert>}
          {formInfo && <FormAlert variant="info">{formInfo}</FormAlert>}
          {/* SMW-93: came from the code page */}
          {emailVerified && !formError && !formInfo && !rateLimit.limit && (
            <FormAlert variant="success">Your email is verified. Log in to continue.</FormAlert>
          )}

          <FormField label="Email address" error={errors.email?.message}>
            <Input
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="name@example.com"
              {...register('email')}
            />
          </FormField>

          <div className="flex flex-col gap-2">
            <FormField label="Password" error={errors.password?.message}>
              <PasswordInput
                autoComplete="current-password"
                placeholder="Enter your password"
                {...register('password')}
              />
            </FormField>
            <Link to={ROUTES.FORGOT_PASSWORD} className={`self-end text-body ${linkClasses}`}>
              Forgot password?
            </Link>
          </div>

          <RateLimitAlert rateLimit={rateLimit} />

          <Button
            type="submit"
            variant="gradient"
            fullWidth
            isLoading={isSubmitting}
            disabled={rateLimit.isBlocked}
          >
            Log In
          </Button>
        </form>

        <div className="flex items-center gap-3 text-small text-fg-secondary">
          <span aria-hidden="true" className="h-px flex-1 bg-soft" />
          or
          <span aria-hidden="true" className="h-px flex-1 bg-soft" />
        </div>
        <GoogleLoginButton />

        <div className="flex flex-col items-center gap-3 text-body">
          <p className="text-fg-brand">
            New here?{' '}
            <Link to={ROUTES.REGISTER} className={linkClasses}>
              Create an account
            </Link>
          </p>
          <Link to={ROUTES.HOME} className={`inline-flex items-center gap-2 ${linkClasses}`}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to home
          </Link>
        </div>
      </div>
    </AuthSplitCard>
  )
}
