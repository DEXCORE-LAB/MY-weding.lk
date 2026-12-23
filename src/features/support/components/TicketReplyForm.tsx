import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Send } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Textarea from '../../../components/form/Textarea'
import Button from '../../../components/ui/Button'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { MESSAGE_MAX, SUPPORT_TICKET_CLOSED } from '../constants/supportTexts'
import { useSendSupportMessage } from '../hooks/useSendSupportMessage'
import { supportMessageSchema } from '../schemas/supportSchemas'
import type { SupportMessageRequest } from '../types/support'

type TicketReplyFormProps = {
  ticketId: number
}

export default function TicketReplyForm({ ticketId }: TicketReplyFormProps) {
  const sendMessage = useSendSupportMessage(ticketId)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<SupportMessageRequest>({
    resolver: zodResolver(supportMessageSchema),
    defaultValues: { message: '' },
  })

  const onSubmit = async (values: SupportMessageRequest) => {
    setFormError(null)
    try {
      await sendMessage.mutateAsync(values)
      reset()
      setFocus('message')
      notify.success('Message sent')
    } catch (error) {
      if (getErrorCode(error) === SUPPORT_TICKET_CLOSED) {
        // A toast, because the page swaps this form for the "closed" note
        notify.error("This ticket was closed, so your message wasn't sent.")
      } else if (!applyFieldErrors(error, setError, ['message'])) {
        setFormError(getErrorMessage(error, "Couldn't send your message. Please try again."))
      }
    }
  }

  return (
    <form noValidate className="flex flex-col gap-3" onSubmit={handleSubmit(onSubmit)}>
      {formError && <FormAlert>{formError}</FormAlert>}
      <FormField
        label="Your message"
        hint={`Up to ${MESSAGE_MAX} characters.`}
        error={errors.message?.message}
      >
        <Textarea
          rows={4}
          maxLength={MESSAGE_MAX}
          placeholder="Write to the support team…"
          {...register('message')}
        />
      </FormField>
      <Button type="submit" className="self-end" leftIcon={<Send />} isLoading={isSubmitting}>
        Send message
      </Button>
    </form>
  )
}
