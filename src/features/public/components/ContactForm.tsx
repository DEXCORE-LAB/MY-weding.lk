import { useEffect, useId, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Send } from 'lucide-react'
import { useAuth } from '../../../hooks/useAuth'
import { notify } from '../../../lib/notify'
import type { AuthUser } from '../../../types/auth'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import Button from '../../../components/ui/Button'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import Textarea from '../../../components/form/Textarea'
import { useSubmitContactMessage } from '../hooks/useSubmitContactMessage'
import {
  contactSchema,
  MESSAGE_MAX,
  MESSAGE_MIN,
  type ContactFormValues,
} from '../schemas/contactSchema'
import CharacterCount from '../../../components/form/CharacterCount'

// Logged-in users get their name and email filled in
function emptyValues(user: AuthUser | null): ContactFormValues {
  return { name: user?.fullName ?? '', email: user?.email ?? '', subject: '', message: '' }
}

export default function ContactForm() {
  const { user } = useAuth()
  const { mutateAsync, isPending } = useSubmitContactMessage()
  const [formError, setFormError] = useState<string | null>(null)
  const countId = useId()

  const {
    register,
    handleSubmit,
    setError,
    getValues,
    setValue,
    reset,
    control,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: emptyValues(user),
  })

  // Logged in while on the page: fill only the fields that are still empty
  useEffect(() => {
    if (!user) return
    if (!getValues('name')) setValue('name', user.fullName)
    if (!getValues('email')) setValue('email', user.email)
  }, [user, getValues, setValue])

  // Count what the backend checks: the trimmed text
  const messageLength = useWatch({ control, name: 'message' }).trim().length

  const onSubmit = async (values: ContactFormValues) => {
    setFormError(null)
    try {
      await mutateAsync(values)
      notify.success("Thanks for your message! We'll get back to you soon.")
      reset(emptyValues(user))
    } catch (error) {
      if (!applyFieldErrors(error, setError, ['name', 'email', 'subject', 'message'])) {
        setFormError(getErrorMessage(error))
      }
    }
  }

  return (
    <section
      aria-labelledby="contact-form-title"
      className="rounded-card border border-line-subtle bg-surface p-6 sm:p-8"
    >
      <h2 id="contact-form-title" className="mb-6 text-h3 text-fg">
        Send us a message
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {formError && <FormAlert>{formError}</FormAlert>}

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Name" error={errors.name?.message}>
            <Input autoComplete="name" {...register('name')} />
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
        </div>

        <FormField label="Subject" error={errors.subject?.message}>
          <Input autoComplete="off" {...register('subject')} />
        </FormField>

        {/* The count row also holds the minimum, so no FormField hint here */}
        <FormField label="Message" error={errors.message?.message}>
          <Textarea rows={6} aria-describedby={countId} {...register('message')} />
          <CharacterCount
            id={countId}
            count={messageLength}
            min={MESSAGE_MIN}
            max={MESSAGE_MAX}
          />
        </FormField>

        <Button
          type="submit"
          variant="gradient"
          fullWidth
          isLoading={isPending}
          leftIcon={<Send />}
        >
          {isPending ? 'Sending…' : 'Send message'}
        </Button>
      </form>
    </section>
  )
}
