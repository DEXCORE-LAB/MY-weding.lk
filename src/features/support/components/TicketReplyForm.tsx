import { useId, useState, type KeyboardEvent } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Send } from 'lucide-react'
import CharacterCount from '../../../components/form/CharacterCount'
import FormAlert from '../../../components/form/FormAlert'
import FormError from '../../../components/form/FormError'
import Textarea from '../../../components/form/Textarea'
import Button from '../../../components/ui/Button'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { cn } from '../../../utils/cn'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { MESSAGE_MAX, SUPPORT_TICKET_CLOSED } from '../constants/supportTexts'
import { supportMessageSchema } from '../schemas/supportSchemas'
import type { SupportMessageRequest } from '../types/support'

// The counter only shows up near the limit
const COUNT_FROM = MESSAGE_MAX * 0.9

type TicketReplyFormProps = {
  // Admin page only: who gets the reply. Also switches to the round Send button (Figma)
  userName?: string
  // Rejects when the message wasn't sent
  onSend: (body: SupportMessageRequest) => Promise<unknown>
}

export default function TicketReplyForm({ userName, onSend }: TicketReplyFormProps) {
  const isAdmin = userName !== undefined
  const errorId = useId()
  const countId = useId()
  const [formError, setFormError] = useState<string | null>(null)
  // On phones Enter stays a new line
  const hasKeyboard = useMediaQuery('(pointer: fine)')

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<SupportMessageRequest>({
    resolver: zodResolver(supportMessageSchema),
    defaultValues: { message: '' },
  })
  // Not trimmed: maxLength counts the spaces too
  const length = useWatch({ control, name: 'message' }).length
  const showCount = length >= COUNT_FROM
  const error = errors.message?.message

  const onSubmit = async (values: SupportMessageRequest) => {
    setFormError(null)
    try {
      // No toast: the message shows up in the chat
      await onSend(values)
      reset()
      setFocus('message')
    } catch (err) {
      if (getErrorCode(err) === SUPPORT_TICKET_CLOSED) {
        // A toast, because the page swaps this form for the "closed" note
        notify.error("This ticket was closed, so your message wasn't sent.")
      } else if (!applyFieldErrors(err, setError, ['message'])) {
        setFormError(getErrorMessage(err, "Couldn't send your message. Please try again."))
      }
    }
  }

  // Enter sends, Shift+Enter is a new line. isComposing: Enter that only picks a typed word
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!hasKeyboard || event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) {
      return
    }
    event.preventDefault()
    if (!event.repeat && !isSubmitting) event.currentTarget.form?.requestSubmit()
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className={cn(
        'flex shrink-0 flex-col gap-2 border-t border-line-subtle bg-surface',
        isAdmin ? 'rounded-b-card-sm p-4' : 'pt-4',
      )}
    >
      {formError && <FormAlert>{formError}</FormAlert>}
      <div className="flex items-end gap-2">
        <Textarea
          rows={1}
          maxLength={MESSAGE_MAX}
          placeholder={isAdmin ? `Write a reply to ${userName}…` : 'Write a reply…'}
          aria-label="Your reply"
          aria-invalid={error ? true : undefined}
          aria-describedby={
            [error && errorId, showCount && countId].filter(Boolean).join(' ') || undefined
          }
          // One line, as tall as the button; grows with the text, then scrolls.
          // "!" because the shared Textarea is taller by default.
          // data-short (useTicketScreen): fewer lines, so the messages stay visible
          className="field-sizing-content max-h-32 group-data-short/ticket:max-h-20 min-h-9! min-w-0 flex-1 resize-none! py-1! sm:py-1.5!"
          onKeyDown={onKeyDown}
          {...register('message')}
        />
        {isAdmin ? (
          <Button
            type="submit"
            iconOnly
            aria-label="Send reply"
            className="shrink-0"
            isLoading={isSubmitting}
          >
            <Send aria-hidden="true" />
          </Button>
        ) : (
          <Button type="submit" className="shrink-0" leftIcon={<Send />} isLoading={isSubmitting}>
            Send
          </Button>
        )}
      </div>
      <FormError id={errorId}>{error}</FormError>
      {showCount && (
        <CharacterCount id={countId} count={length} max={MESSAGE_MAX} subject="Your reply" />
      )}
    </form>
  )
}
