import { useEffect, useId, useState } from 'react'
import { useNavigate } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { LifeBuoy } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import Select from '../../../components/form/Select'
import Textarea from '../../../components/form/Textarea'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import {
  MESSAGE_MAX,
  SUBJECT_MAX,
  SUPPORT_CATEGORIES,
  SUPPORT_CATEGORY_LABELS,
} from '../constants/supportTexts'
import { useCreateSupportTicket } from '../hooks/useCreateSupportTicket'
import { useSupportRoutes } from '../hooks/useSupportRoutes'
import {
  supportTicketSchema,
  type SupportTicketFormInput,
  type SupportTicketFormValues,
} from '../schemas/supportSchemas'

// In form order, for the focus
const FIELDS = ['category', 'subject', 'message'] as const

const CATEGORY_OPTIONS = SUPPORT_CATEGORIES.map((code) => ({
  value: code,
  label: SUPPORT_CATEGORY_LABELS[code],
}))

type NewTicketModalProps = {
  onClose: () => void
}

// Render it only while open, so every opening starts fresh
export default function NewTicketModal({ onClose }: NewTicketModalProps) {
  const formId = useId()
  const navigate = useNavigate()
  const links = useSupportRoutes()
  const createTicket = useCreateSupportTicket()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    getFieldState,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<SupportTicketFormInput, unknown, SupportTicketFormValues>({
    resolver: zodResolver(supportTicketSchema),
    defaultValues: { category: '', subject: '', message: '' },
  })

  // The button loses focus while it's disabled, so go back to the first field
  useEffect(() => {
    if (formError) setFocus('category')
  }, [formError, setFocus])

  const onSubmit = async (values: SupportTicketFormValues) => {
    setFormError(null)
    try {
      const ticket = await createTicket.mutateAsync(values)
      onClose()
      notify.success('Your ticket was sent to the support team')
      navigate(links.ticket(ticket.id))
    } catch (error) {
      if (applyFieldErrors(error, setError, FIELDS)) {
        const firstWrong = FIELDS.find((name) => getFieldState(name).error)
        if (firstWrong) setFocus(firstWrong)
      } else {
        // Errors stay in the modal: toasts are inert behind it
        setFormError(getErrorMessage(error, "Couldn't send your ticket. Please try again."))
      }
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      icon={LifeBuoy}
      title="New ticket"
      description="Tell us what happened. We'll answer on the ticket's page."
      size="lg"
      dismissible={!isSubmitting}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form={formId} isLoading={isSubmitting}>
            Send ticket
          </Button>
        </>
      }
    >
      <form
        id={formId}
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-5 pb-2"
      >
        {formError && <FormAlert>{formError}</FormAlert>}

        <FormField label="Category" error={errors.category?.message}>
          <Select
            data-autofocus
            placeholder="Choose a category"
            options={CATEGORY_OPTIONS}
            {...register('category')}
          />
        </FormField>

        <FormField
          label="Subject"
          hint={`Up to ${SUBJECT_MAX} characters.`}
          error={errors.subject?.message}
        >
          <Input autoComplete="off" maxLength={SUBJECT_MAX} {...register('subject')} />
        </FormField>

        <FormField
          label="Message"
          hint={`Up to ${MESSAGE_MAX} characters.`}
          error={errors.message?.message}
        >
          <Textarea rows={6} maxLength={MESSAGE_MAX} {...register('message')} />
        </FormField>
      </form>
    </Modal>
  )
}
