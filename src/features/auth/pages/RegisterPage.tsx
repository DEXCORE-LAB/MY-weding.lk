import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import Button from '../../../components/ui/Button'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import PasswordInput from '../../../components/form/PasswordInput'
import { registerCouple, registerVendor } from '../api/authApi'
import type { AccountType, RegisterRequest } from '../types/auth'
import AuthCard from '../components/AuthCard'
import { authLinkClasses } from '../components/authLinkClasses'
import {
  registerSchema,
  type RegisterFormInput,
  type RegisterFormValues,
} from '../schemas/registerSchema'

type RegisterPageProps = {
  // Fixed by the route: /register/couple or /register/vendor (SMW-92)
  accountType: AccountType
}

const DESCRIPTIONS: Record<AccountType, string> = {
  COUPLE: 'Create your couple account to start planning.',
  VENDOR: 'Create your vendor account to list your business.',
}

// SMW-48 (form), rebuilt per role in SMW-94 / SMW-95
export default function RegisterPage({ accountType }: RegisterPageProps) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormInput, unknown, RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  })

  if (user) return <Navigate to={ROUTES.dashboardFor(user.role)} replace />

  const onSubmit = async (values: RegisterFormValues) => {
    setFormError(null)
    const body: RegisterRequest = {
      fullName: values.fullName,
      email: values.email,
      password: values.password,
      // undefined is left out of the JSON; the backend rejects ""
      phone: values.phone || undefined,
    }

    try {
      await (accountType === 'VENDOR' ? registerVendor(body) : registerCouple(body))
      notify.success('Your account has been created. Please log in.')
      navigate(ROUTES.LOGIN, { state: { email: values.email } })
    } catch (error) {
      if (getErrorStatus(error) === 409) {
        setError('email', { type: 'server', message: 'Email already registered' }, { shouldFocus: true })
      } else if (
        !applyFieldErrors(error, setError, ['fullName', 'email', 'phone', 'password'])
      ) {
        setFormError(getErrorMessage(error))
      }
    }
  }

  return (
    <AuthCard
      title="Create your account"
      description={DESCRIPTIONS[accountType]}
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
          label="Phone (optional)"
          hint="For example +94771234567"
          error={errors.phone?.message}
        >
          <Input type="tel" autoComplete="tel" inputMode="tel" {...register('phone')} />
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

        <Button type="submit" variant="gradient" fullWidth isLoading={isSubmitting}>
          Create account
        </Button>

        <p className="text-center text-small text-fg-secondary">
          By creating an account you agree to the{' '}
          <Link to={ROUTES.TERMS} className={authLinkClasses}>
            Terms
          </Link>{' '}
          and{' '}
          <Link to={ROUTES.PRIVACY} className={authLinkClasses}>
            Privacy Policy
          </Link>
          .
        </p>
      </form>
    </AuthCard>
  )
}
