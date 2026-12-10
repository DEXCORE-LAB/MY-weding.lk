import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import Button from '../../../components/ui/Button'
import CodeInput from '../../../components/form/CodeInput'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import { verifyEmail } from '../api/authApi'
import { AUTH_ERROR_CODES } from '../constants/authErrorCodes'
import { verifyCodeSchema, type VerifyCodeFormValues } from '../schemas/verifyEmailSchema'
import type { VerifyEmailResponse } from '../types/auth'
import { CODE_EXPIRY_MINUTES } from '../utils/pendingVerification'

const WRONG_CODE = "That code is wrong or has expired. Check your newest email, or get a new code."
const LOCKED = 'Too many wrong tries, so this code no longer works. Get a new code to try again.'

type VerifyCodeFormProps = {
  email: string
  // Runs after a 2xx; the vendor token is in result, couples get null
  onVerified: (result: VerifyEmailResponse | null) => Promise<void> | void
}

// SMW-93. The 6-digit code form. Submits on the button or Enter only: each try counts
// (5 per code), so a half-typed or mis-pasted code must never be sent by itself
export default function VerifyCodeForm({ email, onVerified }: VerifyCodeFormProps) {
  const [formError, setFormError] = useState<string | null>(null)
  // TODO(M1): a new code (resend, SMW-93 step 4) unlocks it again
  const [locked, setLocked] = useState(false)

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<VerifyCodeFormValues>({
    resolver: zodResolver(verifyCodeSchema),
    defaultValues: { code: '' },
  })

  const onSubmit = async ({ code }: VerifyCodeFormValues) => {
    setFormError(null)
    try {
      const result = await verifyEmail({ email, code })
      await onVerified(result)
    } catch (error) {
      const errorCode = getErrorCode(error)
      if (errorCode === AUTH_ERROR_CODES.VERIFICATION_CODE_INVALID) {
        setError('code', { type: 'server', message: WRONG_CODE }, { shouldFocus: true })
      } else if (errorCode === AUTH_ERROR_CODES.VERIFICATION_CODE_LOCKED) {
        setLocked(true)
        setFormError(LOCKED)
      } else if (!applyFieldErrors(error, setError, ['code'])) {
        setFormError(getErrorMessage(error))
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      {formError && <FormAlert>{formError}</FormAlert>}

      <FormField
        label="Verification code"
        hint={`6 digits. The code expires ${CODE_EXPIRY_MINUTES} minutes after we send it.`}
        error={errors.code?.message}
      >
        <Controller
          name="code"
          control={control}
          render={({ field }) => (
            <CodeInput
              ref={field.ref}
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              disabled={locked}
              // The only thing to do on this page
              autoFocus
            />
          )}
        />
      </FormField>

      <Button
        type="submit"
        variant="gradient"
        fullWidth
        isLoading={isSubmitting}
        disabled={locked}
      >
        Verify email
      </Button>
    </form>
  )
}
