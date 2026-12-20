import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { getRetryAfter } from '../../../utils/getRetryAfter'
import Checkbox from '../../../components/form/Checkbox'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import PasswordInput from '../../../components/form/PasswordInput'
import { registerVendor } from '../api/authApi'
import { AUTH_ERROR_CODES } from '../constants/authErrorCodes'
import { RESEND_COOLDOWN_SECONDS, savePendingVerification } from '../utils/pendingVerification'
import { clearVendorApplicationToken } from '../utils/vendorApplicationToken'
import AuthSplitCard from '../components/AuthSplitCard'
import AuthStepLabel from '../components/AuthStepLabel'
import CooldownSubmitButton from '../components/CooldownSubmitButton'
import NewTabLink from '../components/NewTabLink'
import RateLimitAlert from '../components/RateLimitAlert'
import { useRateLimit } from '../hooks/useRateLimit'
import { authLinkClasses } from '../components/authLinkClasses'
import {
  vendorRegisterSchema,
  type VendorRegisterFormInput,
  type VendorRegisterFormValues,
} from '../schemas/vendorRegisterSchema'
import vendorPhoto from '../../../assets/auth/register-vendor.jpg'

const UNDER_REVIEW = "Your application is already under review. We'll email you when it's decided."
const REAPPLY_COOLDOWN =
  'We sent a code to this email less than a minute ago. Please wait a moment, then try again.'

// Outside the component: the hooks lint reads Date.now() in the handler as a render call
function msFromNow(seconds: number) {
  return Date.now() + seconds * 1000
}

// Vendor sign-up step 1 of 2 (SMW-95). Then /verify-email, then step 2 (SMW-97)
export default function VendorRegisterPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  // Not an error: under review, or wait a moment (SMW-93)
  const [formInfo, setFormInfo] = useState<string | null>(null)
  // Re-apply within 60 s of the last code (429): submit waits until then
  const [retryAt, setRetryAt] = useState(0)
  // 429 RATE_LIMIT_EXCEEDED (SMW-106). Each submit clears both waits' messages, and one
  // response sets at most one of them, so the two never show together
  const rateLimit = useRateLimit()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<VendorRegisterFormInput, unknown, VendorRegisterFormValues>({
    resolver: zodResolver(vendorRegisterSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  })

  if (user) return <Navigate to={ROUTES.dashboardFor(user.role)} replace />

  const onSubmit = async (values: VendorRegisterFormValues) => {
    if (rateLimit.isBlocked) return
    setFormError(null)
    setFormInfo(null)
    rateLimit.clear()

    try {
      await registerVendor({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        acceptTerms: true,
      })
      // The backend just emailed a code. Stored, so the code page survives a refresh
      savePendingVerification(values.email, 'VENDOR')
      // A new registration closes any older application token on the backend too
      clearVendorApplicationToken()
      // Push, not replace: Back lets them fix a mistyped email
      navigate(ROUTES.VERIFY_EMAIL)
    } catch (error) {
      if (rateLimit.handleError(error)) return
      const errorCode = getErrorCode(error)
      if (errorCode === AUTH_ERROR_CODES.VENDOR_REAPPLY_COOLDOWN) {
        const seconds = getRetryAfter(error) ?? RESEND_COOLDOWN_SECONDS
        setRetryAt(msFromNow(seconds))
        setFormInfo(REAPPLY_COOLDOWN)
      } else if (errorCode === AUTH_ERROR_CODES.VENDOR_APPLICATION_UNDER_REVIEW) {
        setFormInfo(UNDER_REVIEW)
      } else if (getErrorStatus(error) === 409) {
        setError('email', { type: 'server', message: 'Email already registered' }, { shouldFocus: true })
      } else if (!applyFieldErrors(error, setError, ['fullName', 'email', 'password'])) {
        setFormError(getErrorMessage(error))
      }
    }
  }

  return (
    <AuthSplitCard
      image={vendorPhoto}
      imageTitle="Grow your wedding business."
      imageText="Reach couples across Sri Lanka who are planning their big day."
      eyebrow={<AuthStepLabel current={1} total={2} label="Account details" />}
      title="Create your vendor account"
      description="Set up your login first. After you verify your email, you'll tell us about your business."
      footer={
        <>
          Already have an account?{' '}
          <Link to={ROUTES.LOGIN} className={authLinkClasses}>
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {formError && <FormAlert>{formError}</FormAlert>}
        {formInfo && <FormAlert variant="info">{formInfo}</FormAlert>}

        <Link to={ROUTES.REGISTER} className={`self-start text-body ${authLinkClasses}`}>
          Choose a different account type
        </Link>

        <FormField label="Full name" error={errors.fullName?.message}>
          <Input autoComplete="name" {...register('fullName')} />
        </FormField>

        <FormField label="Email" error={errors.email?.message}>
          <Input
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            {...register('email')}
          />
        </FormField>

        <FormField
          label="Password"
          hint="8–72 characters, with at least one letter and one number."
          error={errors.password?.message}
        >
          <PasswordInput autoComplete="new-password" {...register('password')} />
        </FormField>

        <FormField label="Confirm password" error={errors.confirmPassword?.message}>
          <PasswordInput autoComplete="new-password" {...register('confirmPassword')} />
        </FormField>

        <Checkbox
          label={
            <>
              I agree to the <NewTabLink to={ROUTES.TERMS}>Terms</NewTabLink> and{' '}
              <NewTabLink to={ROUTES.PRIVACY}>Privacy Policy</NewTabLink>.
            </>
          }
          error={errors.acceptTerms?.message}
          {...register('acceptTerms')}
        />

        <RateLimitAlert rateLimit={rateLimit} />

        <CooldownSubmitButton
          key={retryAt}
          availableAt={retryAt}
          isLoading={isSubmitting}
          blocked={rateLimit.isBlocked}
        >
          Continue
        </CooldownSubmitButton>
      </form>
    </AuthSplitCard>
  )
}
