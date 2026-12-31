import { useEffect, useId, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { UserRound } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import Select from '../../../components/form/Select'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { GUEST_ERROR_CODES } from '../constants/guestErrorCodes'
import {
  GUEST_SIDES,
  RSVP_STATUS_LABELS,
  RSVP_STATUSES,
  SIDE_LABELS,
} from '../constants/guestOptions'
import { GUEST_TEXTS as TEXTS } from '../constants/guestTexts'
import { GuestGoneError, HouseholdGoneError, useSaveGuest } from '../hooks/useSaveGuest'
import { guestSchema, type GuestFormInput, type GuestFormValues } from '../schemas/guestSchema'
import type { Guest, Household } from '../types/guest'
import { toPhoneInput } from '../utils/phone'
import PhoneField from './PhoneField'

// In form order, for the focus
const FIELDS = [
  'fullName',
  'householdId',
  'side',
  'phone',
  'email',
  'rsvpStatus',
  'tableLabel',
] as const

const SIDE_OPTIONS = GUEST_SIDES.map((side) => ({ value: side, label: SIDE_LABELS[side] }))
const REPLY_OPTIONS = RSVP_STATUSES.map((status) => ({
  value: status,
  label: RSVP_STATUS_LABELS[status],
}))

type GuestModalProps = {
  // null = add a new one
  guest: Guest | null
  households: Household[]
  // The guest's own, or the list's household filter when adding; null = nothing chosen yet
  initialHouseholdId: number | null
  onClose: () => void
  // Edit only: the guest was deleted somewhere else. Closes the modal too
  onGone?: () => void
}

// Render it only while open, so every opening starts fresh
export default function GuestModal({
  guest,
  households,
  initialHouseholdId,
  onClose,
  onGone,
}: GuestModalProps) {
  const formId = useId()
  const saveGuest = useSaveGuest()
  const [formError, setFormError] = useState<string | null>(null)
  const savedPhone = guest?.phone ?? null
  // Not in the list (page out of date): start empty, so we never send a household nobody sees
  const initialHousehold = households.find((h) => h.id === initialHouseholdId)

  const {
    register,
    handleSubmit,
    getFieldState,
    setError,
    setFocus,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<GuestFormInput, unknown, GuestFormValues>({
    resolver: zodResolver(guestSchema(savedPhone)),
    defaultValues: {
      fullName: guest?.fullName ?? '',
      householdId: initialHousehold ? String(initialHousehold.id) : '',
      side: guest?.side ?? initialHousehold?.side ?? '',
      phone: toPhoneInput(savedPhone),
      email: guest?.email ?? '',
      rsvpStatus: guest?.rsvpStatus ?? 'PENDING',
      tableLabel: guest?.tableLabel ?? '',
    },
  })
  const rsvpStatus = useWatch({ control, name: 'rsvpStatus' })
  const phone = useWatch({ control, name: 'phone' })
  const isAttending = rsvpStatus === 'ACCEPTED'

  // Save loses focus while it's disabled, so go back to the first field
  useEffect(() => {
    if (formError) setFocus('fullName')
  }, [formError, setFocus])

  // A new household fills in its side, unless the couple already chose one themselves
  const onHouseholdChange = (value: string) => {
    const household = households.find((h) => String(h.id) === value)
    if (household && !getFieldState('side').isDirty) setValue('side', household.side)
  }

  const onSubmit = async (values: GuestFormValues) => {
    setFormError(null)
    try {
      const saved = await saveGuest.mutateAsync({ id: guest?.id ?? null, body: values })
      onClose()
      notify.success(guest ? TEXTS.saved(saved.fullName) : TEXTS.added(saved.fullName))
    } catch (error) {
      if (error instanceof GuestGoneError) {
        onGone?.()
        notify.error(TEXTS.gone)
      } else if (error instanceof HouseholdGoneError) {
        setValue('householdId', '')
        setError(
          'householdId',
          { type: 'server', message: TEXTS.householdGoneField },
          { shouldFocus: true },
        )
      } else if (getErrorCode(error) === GUEST_ERROR_CODES.GUEST_TABLE_NEEDS_ACCEPTED) {
        // Our form never sends one, so the reply was changed somewhere else
        setError(
          'rsvpStatus',
          { type: 'server', message: TEXTS.tableNeedsAccepted },
          { shouldFocus: true },
        )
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
      icon={UserRound}
      title={guest ? TEXTS.editTitle : TEXTS.addTitle}
      description={TEXTS.formIntro}
      dismissible={!isSubmitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            {TEXTS.cancel}
          </Button>
          <Button type="submit" form={formId} isLoading={isSubmitting}>
            {guest ? TEXTS.save : TEXTS.add}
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

        <FormField label={TEXTS.nameLabel} error={errors.fullName?.message}>
          <Input
            data-autofocus
            autoComplete="off"
            placeholder={TEXTS.namePlaceholder}
            {...register('fullName')}
          />
        </FormField>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label={TEXTS.householdLabel} error={errors.householdId?.message}>
            <Select
              placeholder={TEXTS.householdPlaceholder}
              options={households.map((h) => ({ value: String(h.id), label: h.name }))}
              {...register('householdId', {
                onChange: (event) => onHouseholdChange(event.target.value),
              })}
            />
          </FormField>
          <FormField label={TEXTS.sideLabel} hint={TEXTS.sideHint} error={errors.side?.message}>
            <Select
              placeholder={TEXTS.sidePlaceholder}
              options={SIDE_OPTIONS}
              {...register('side')}
            />
          </FormField>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <PhoneField
            label={TEXTS.phoneLabel}
            error={errors.phone?.message}
            value={phone}
            saved={savedPhone}
            field={register('phone')}
          />
          <FormField label={TEXTS.emailLabel} error={errors.email?.message}>
            <Input type="email" autoComplete="off" {...register('email')} />
          </FormField>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            label={TEXTS.replyLabel}
            hint={TEXTS.replyHint}
            error={errors.rsvpStatus?.message}
          >
            <Select options={REPLY_OPTIONS} {...register('rsvpStatus')} />
          </FormField>
          {/* Hidden unless attending; the schema drops a hidden value too */}
          {isAttending && (
            <FormField
              label={TEXTS.tableLabel}
              hint={TEXTS.tableHint}
              error={errors.tableLabel?.message}
            >
              <Input autoComplete="off" {...register('tableLabel')} />
            </FormField>
          )}
        </div>
      </form>
    </Modal>
  )
}
