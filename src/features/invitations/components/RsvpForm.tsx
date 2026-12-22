import { useId, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Send } from 'lucide-react'
import Button from '../../../components/ui/Button'
import CharacterCount from '../../../components/form/CharacterCount'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Select from '../../../components/form/Select'
import Textarea from '../../../components/form/Textarea'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { useFocusOnMount } from '../hooks/useFocusOnMount'
import { useSubmitRsvp } from '../hooks/useSubmitRsvp'
import {
  RSVP_MESSAGE_MAX,
  rsvpSchema,
  type RsvpFormInput,
  type RsvpFormValues,
} from '../schemas/rsvpSchema'
import { isGuestsChanged, RSVP_CLOSED } from '../constants/rsvpErrorCodes'
import type { RsvpInvitationResponse } from '../types/rsvp'
import { RSVP_ANSWERS, RSVP_STATUS_LABELS } from '../utils/rsvpStatusLabels'

type RsvpFormProps = {
  token: string
  invitation: RsvpInvitationResponse
  // True when changing an earlier reply: shows Cancel and different wording
  isEditing: boolean
  focusOnMount: boolean
  onSaved: () => void
  onCancel: () => void
  // RSVPs closed while the page was open
  onClosed: () => void
  // The couple changed the guests while the page was open
  onGuestsChanged: () => void
}

const answerOptions = RSVP_ANSWERS.map((value) => ({ value, label: RSVP_STATUS_LABELS[value] }))

// Previous answers (PENDING = not chosen yet) and message fill the form
function initialValues(invitation: RsvpInvitationResponse): RsvpFormInput {
  return {
    answers: invitation.guests.map((g) => ({
      rsvpStatus: g.rsvpStatus === 'PENDING' ? '' : g.rsvpStatus,
    })),
    message: invitation.message ?? '',
  }
}

export default function RsvpForm({
  token,
  invitation,
  isEditing,
  focusOnMount,
  onSaved,
  onCancel,
  onClosed,
  onGuestsChanged,
}: RsvpFormProps) {
  const { guests } = invitation
  const { mutateAsync, isPending } = useSubmitRsvp(token)
  const [formError, setFormError] = useState<string | null>(null)
  const titleId = useId()
  const countId = useId()
  const titleRef = useFocusOnMount<HTMLHeadingElement>(focusOnMount)

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors },
  } = useForm<RsvpFormInput, unknown, RsvpFormValues>({
    resolver: zodResolver(rsvpSchema),
    defaultValues: initialValues(invitation),
  })

  // Count what the backend checks: the trimmed text
  const messageLength = useWatch({ control, name: 'message' }).trim().length

  const onSubmit = async (values: RsvpFormValues) => {
    setFormError(null)
    try {
      await mutateAsync({
        // Same order as guests, so the index gives the guestId
        answers: guests.map((guest, i) => ({
          guestId: guest.id,
          rsvpStatus: values.answers[i].rsvpStatus,
        })),
        message: values.message,
      })
      notify.success(
        isEditing ? 'Your changes have been saved.' : 'Thank you! Your reply has been sent.',
      )
      onSaved()
    } catch (error) {
      // The invitation is already reloaded here (useSubmitRsvp); the page explains what changed
      const code = getErrorCode(error)
      if (code === RSVP_CLOSED) {
        onClosed()
        return
      }
      if (isGuestsChanged(code)) {
        onGuestsChanged()
        return
      }
      // Link replaced: the page now shows "link isn't valid"
      if (getErrorStatus(error) === 404) return
      if (!applyFieldErrors(error, setError, ['message'])) {
        setFormError(getErrorMessage(error))
      }
    }
  }

  const single = guests.length === 1

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 id={titleId} ref={titleRef} tabIndex={-1} className="text-h3 text-fg outline-none">
          {isEditing ? 'Change your reply' : 'Will you join us?'}
        </h2>
        <p className="text-body text-fg-secondary">
          {single
            ? 'Please let the couple know if you can come.'
            : 'Please choose an answer for everyone on this invitation.'}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {formError && <FormAlert>{formError}</FormAlert>}

        <div className="flex flex-col gap-4">
          {guests.map((guest, i) => (
            <FormField
              key={guest.id}
              label={guest.fullName}
              error={errors.answers?.[i]?.rsvpStatus?.message}
            >
              <Select
                options={answerOptions}
                placeholder="Choose an answer"
                {...register(`answers.${i}.rsvpStatus`)}
              />
            </FormField>
          ))}
        </div>

        {/* The count row is linked to the textarea, so no FormField hint */}
        <FormField label="Message to the couple (optional)" error={errors.message?.message}>
          <Textarea rows={4} aria-describedby={countId} {...register('message')} />
          <CharacterCount id={countId} count={messageLength} max={RSVP_MESSAGE_MAX} />
        </FormField>

        {/* Stacked full width on mobile, side by side from sm */}
        <div className="flex flex-col gap-3 sm:flex-row-reverse">
          <Button
            type="submit"
            variant="gradient"
            isLoading={isPending}
            leftIcon={<Send />}
            className="sm:flex-1"
          >
            {isPending ? 'Sending…' : isEditing ? 'Save changes' : 'Send reply'}
          </Button>
          {isEditing && (
            <Button
              variant="secondary"
              disabled={isPending}
              onClick={onCancel}
              className="sm:flex-1"
            >
              Cancel
            </Button>
          )}
        </div>
      </form>
    </section>
  )
}
