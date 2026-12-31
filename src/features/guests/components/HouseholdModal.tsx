import { useEffect, useId, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { House } from 'lucide-react'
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
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { GUEST_SIDES, SIDE_LABELS } from '../constants/guestOptions'
import { HOUSEHOLD_TEXTS as TEXTS } from '../constants/householdTexts'
import { useSaveHousehold } from '../hooks/useSaveHousehold'
import {
  householdSchema,
  type HouseholdFormInput,
  type HouseholdFormValues,
} from '../schemas/householdSchema'
import type { Household } from '../types/guest'
import { toPhoneInput } from '../utils/phone'
import PhoneField from './PhoneField'

// In form order, for the focus
const FIELDS = ['name', 'side', 'contactEmail', 'contactPhone', 'notes'] as const

const SIDE_OPTIONS = GUEST_SIDES.map((side) => ({ value: side, label: SIDE_LABELS[side] }))

type HouseholdModalProps = {
  // null = add a new one
  household: Household | null
  onClose: () => void
  // Edit only: the household was deleted somewhere else. Closes the modal too
  onGone: () => void
}

// Render it only while open, so every opening starts fresh
export default function HouseholdModal({ household, onClose, onGone }: HouseholdModalProps) {
  const formId = useId()
  const saveHousehold = useSaveHousehold()
  const [formError, setFormError] = useState<string | null>(null)
  const savedPhone = household?.contactPhone ?? null

  const {
    register,
    handleSubmit,
    getFieldState,
    setError,
    setFocus,
    control,
    formState: { errors, isSubmitting },
  } = useForm<HouseholdFormInput, unknown, HouseholdFormValues>({
    resolver: zodResolver(householdSchema(savedPhone)),
    defaultValues: {
      name: household?.name ?? '',
      side: household?.side ?? '',
      contactEmail: household?.contactEmail ?? '',
      contactPhone: toPhoneInput(savedPhone),
      notes: household?.notes ?? '',
    },
  })

  const contactPhone = useWatch({ control, name: 'contactPhone' })

  // Save loses focus while it's disabled, so go back to the first field
  useEffect(() => {
    if (formError) setFocus('name')
  }, [formError, setFocus])

  const onSubmit = async (values: HouseholdFormValues) => {
    setFormError(null)
    try {
      const saved = await saveHousehold.mutateAsync({ id: household?.id ?? null, body: values })
      onClose()
      notify.success(household ? TEXTS.saved(saved.name) : TEXTS.added(saved.name))
    } catch (error) {
      if (household && getErrorStatus(error) === 404) {
        onGone()
        notify.error(TEXTS.gone)
      } else if (applyFieldErrors(error, setError, FIELDS)) {
        // The server's order can differ from the form's
        const firstWrong = FIELDS.find((name) => getFieldState(name).error)
        if (firstWrong) setFocus(firstWrong)
      } else {
        setFormError(getErrorMessage(error))
      }
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      icon={House}
      title={household ? TEXTS.editTitle : TEXTS.addTitle}
      description={TEXTS.formIntro}
      dismissible={!isSubmitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            {TEXTS.cancel}
          </Button>
          <Button type="submit" form={formId} isLoading={isSubmitting}>
            {household ? TEXTS.save : TEXTS.add}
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

        <FormField label={TEXTS.nameLabel} error={errors.name?.message}>
          <Input
            data-autofocus
            autoComplete="off"
            placeholder={TEXTS.namePlaceholder}
            {...register('name')}
          />
        </FormField>

        <FormField label={TEXTS.sideLabel} error={errors.side?.message}>
          <Select placeholder={TEXTS.sidePlaceholder} options={SIDE_OPTIONS} {...register('side')} />
        </FormField>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label={TEXTS.emailLabel} error={errors.contactEmail?.message}>
            <Input type="email" autoComplete="off" {...register('contactEmail')} />
          </FormField>
          <PhoneField
            label={TEXTS.phoneLabel}
            error={errors.contactPhone?.message}
            value={contactPhone}
            saved={savedPhone}
            field={register('contactPhone')}
          />
        </div>

        <FormField label={TEXTS.notesLabel} hint={TEXTS.notesHint} error={errors.notes?.message}>
          <Textarea rows={3} {...register('notes')} />
        </FormField>
      </form>
    </Modal>
  )
}
