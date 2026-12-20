import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import Button from '../../../components/ui/Button'
import Checkbox from '../../../components/form/Checkbox'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import PasswordInput from '../../../components/form/PasswordInput'
import { registerCouple } from '../api/authApi'
import { RESEND_COOLDOWN_SECONDS, savePendingVerification } from '../utils/pendingVerification'
import { clearVendorApplicationToken } from '../utils/vendorApplicationToken'
import AuthSplitCard from '../components/AuthSplitCard'
import NewTabLink from '../components/NewTabLink'
import RateLimitAlert from '../components/RateLimitAlert'
import { useRateLimit } from '../hooks/useRateLimit'
import { authLinkClasses } from '../components/authLinkClasses'
import {
  coupleRegisterSchema,
  type CoupleRegisterFormInput,
  type CoupleRegisterFormValues,
} from '../schemas/coupleRegisterSchema'
import couplePhoto from '../../../assets/register/auth-register.webp'

// Backend field names, in the form's order (used for server errors and focus)
const SERVER_FIELDS = [
  'brideName',
  'groomName',
  'phone',
  'email',
  'password',
  'acceptedTerms',
] as const

// Couple sign-up at /register/couple (SMW-48, rebuilt in SMW-94). Then /verify-email
export default function RegisterPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  // 429 RATE_LIMIT_EXCEEDED (SMW-106)
  const rateLimit = useRateLimit()

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    getFieldState,
    formState: { errors, isSubmitting },
  } = useForm<CoupleRegisterFormInput, unknown, CoupleRegisterFormValues>({
    resolver: zodResolver(coupleRegisterSchema),
    defaultValues: {
      brideName: '',
      groomName: '',
      phone: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptedTerms: false,
    },
  })

  if (user) return <Navigate to={ROUTES.dashboardFor(user.role)} replace />

  const onSubmit = async (values: CoupleRegisterFormValues) => {
    if (rateLimit.isBlocked) return
    setFormError(null)
    rateLimit.clear()

    try {
      await registerCouple({
        brideName: values.brideName,
        groomName: values.groomName,
        // Already +94 and 9 digits (schema)
        phone: values.phone,
        email: values.email,
        password: values.password,
        acceptedTerms: true,
      })
      // The backend just emailed a code. Stored, so the code page survives a refresh.
      // The phone is for the SMS option (behind VITE_SMS_VERIFICATION)
      savePendingVerification(values.email, 'COUPLE', RESEND_COOLDOWN_SECONDS, true, values.phone)
      // Drop any vendor application token left in this tab from an earlier sign-up
      clearVendorApplicationToken()
      // Push, not replace: Back lets them fix a mistyped email
      navigate(ROUTES.VERIFY_EMAIL)
    } catch (error) {
      if (rateLimit.handleError(error)) return
      if (getErrorStatus(error) === 409) {
        setError('email', { type: 'server', message: 'Email already registered' }, { shouldFocus: true })
      } else if (applyFieldErrors(error, setError, SERVER_FIELDS)) {
        // The server's order isn't fixed: focus the first wrong field in the form's order
        const firstWrong = SERVER_FIELDS.find((name) => getFieldState(name).error)
        if (firstWrong) setFocus(firstWrong)
      } else {
        // Anything else without field errors (incl. a 429 without the rate-limit code)
        setFormError(getErrorMessage(error))
      }
    }
  }

  return (
    <AuthSplitCard
      image={couplePhoto}
      imagePosition="center 30%"
      imageTitle="Your forever starts here."
      imageText="Find trusted vendors, manage your budget and plan every detail together."
      title="Create your account"
      description="Start planning your big day in just a few minutes."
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

        <Link to={ROUTES.REGISTER} className={`self-start text-body ${authLinkClasses}`}>
          Choose a different account type
        </Link>

        <div className="grid gap-5 sm:grid-cols-2">
          {/* autoComplete off: the browser would fill the same saved name into both */}
          <FormField label="Bride name" error={errors.brideName?.message}>
            <Input
              autoComplete="off"
              placeholder="Enter bride's name"
              {...register('brideName')}
            />
          </FormField>
          <FormField label="Groom name" error={errors.groomName?.message}>
            <Input
              autoComplete="off"
              placeholder="Enter groom's name"
              {...register('groomName')}
            />
          </FormField>
        </div>

        <FormField
          label="Phone number"
          hint="Sri Lankan mobile number. +94 is added for you."
          error={errors.phone?.message}
        >
          <Input
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="77 123 4567"
            leftSlot="+94"
            {...register('phone')}
          />
        </FormField>

        <FormField label="Email address" error={errors.email?.message}>
          <Input
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="name@example.com"
            {...register('email')}
          />
        </FormField>

        <FormField
          label="Password"
          hint="8–72 characters, with at least one letter and one number."
          error={errors.password?.message}
        >
          <PasswordInput
            autoComplete="new-password"
            placeholder="Create a password"
            {...register('password')}
          />
        </FormField>

        <FormField label="Confirm password" error={errors.confirmPassword?.message}>
          <PasswordInput
            autoComplete="new-password"
            placeholder="Re-enter password"
            {...register('confirmPassword')}
          />
        </FormField>

        <Checkbox
          label={
            <>
              I agree to the <NewTabLink to={ROUTES.TERMS}>Terms</NewTabLink> and{' '}
              <NewTabLink to={ROUTES.PRIVACY}>Privacy Policy</NewTabLink>.
            </>
          }
          error={errors.acceptedTerms?.message}
          {...register('acceptedTerms')}
        />

        <RateLimitAlert rateLimit={rateLimit} />

        <Button
          type="submit"
          variant="gradient"
          fullWidth
          isLoading={isSubmitting}
          disabled={rateLimit.isBlocked}
        >
          Create account
        </Button>
      </form>
    </AuthSplitCard>
  )
}
