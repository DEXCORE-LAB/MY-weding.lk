import { useId, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { UseMutationResult } from '@tanstack/react-query'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import Button from '../../../components/ui/Button'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { GUEST_ERROR_CODES } from '../constants/guestErrorCodes'
import { HOUSEHOLD_TEXTS } from '../constants/householdTexts'
import { RSVP_LINK_TEXTS as TEXTS } from '../constants/rsvpLinkTexts'
import {
  deadlineSchema,
  todayInColombo,
  type DeadlineFormInput,
  type DeadlineFormValues,
} from '../schemas/deadlineSchema'
import type { RsvpLink } from '../types/guest'

type RsvpDeadlineFormProps = {
  deadline: string | null
  // useSetRsvpDeadline, owned by the modal so it can block closing while saving
  setDeadline: UseMutationResult<RsvpLink, Error, string | null>
  onGone: () => void
}

// Only shown once the household has a link: the backend needs one first
export default function RsvpDeadlineForm({ deadline, setDeadline, onGone }: RsvpDeadlineFormProps) {
  const headingId = useId()
  const [saved, setSaved] = useState<{ deadline: string | null } | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [pending, setPending] = useState<'save' | 'remove' | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setFocus,
    formState: { errors },
  } = useForm<DeadlineFormInput, unknown, DeadlineFormValues>({
    resolver: zodResolver(deadlineSchema),
    defaultValues: { deadline: deadline ?? '' },
  })

  const save = async (value: string | null, action: 'save' | 'remove') => {
    setSaved(null)
    setFormError(null)
    setPending(action)
    try {
      const link = await setDeadline.mutateAsync(value)
      reset({ deadline: link.deadline ?? '' })
      setSaved({ deadline: link.deadline })
    } catch (error) {
      // Links are only deleted with their household
      if (getErrorStatus(error) === 404) {
        onGone()
        notify.error(HOUSEHOLD_TEXTS.gone)
        return
      }
      if (getErrorCode(error) === GUEST_ERROR_CODES.RSVP_DEADLINE_IN_PAST) {
        setError('deadline', { message: TEXTS.deadlineInPast })
      } else if (!applyFieldErrors(error, setError, ['deadline'])) {
        setFormError(getErrorMessage(error))
      }
    } finally {
      setPending(null)
    }
    // The button was disabled while saving and lost the focus
    setFocus('deadline')
  }

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h3 id={headingId} className="text-h4 text-fg">
          {TEXTS.deadlineHeading}
        </h3>
        <p className="text-body text-fg-secondary">{TEXTS.deadlineCurrent(deadline)}</p>
      </div>

      {saved && <FormAlert variant="success">{TEXTS.deadlineSaved(saved.deadline)}</FormAlert>}
      {formError && <FormAlert>{formError}</FormAlert>}

      <form
        noValidate
        onSubmit={handleSubmit((values) => save(values.deadline, 'save'))}
        className="flex flex-col gap-3"
      >
        <FormField
          label={TEXTS.deadlineLabel}
          hint={TEXTS.deadlineHint}
          error={errors.deadline?.message}
        >
          <Input type="date" min={todayInColombo()} {...register('deadline')} />
        </FormField>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button type="submit" isLoading={pending === 'save'} disabled={pending !== null}>
            {TEXTS.deadlineSave}
          </Button>
          {deadline && (
            <Button
              variant="secondary"
              isLoading={pending === 'remove'}
              disabled={pending !== null}
              onClick={() => save(null, 'remove')}
            >
              {TEXTS.deadlineRemove}
            </Button>
          )}
        </div>
      </form>
    </section>
  )
}
