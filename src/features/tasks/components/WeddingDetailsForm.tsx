import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CalendarClock } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import Select from '../../../components/form/Select'
import Button from '../../../components/ui/Button'
import ConfirmModal from '../../../components/ui/ConfirmModal'
import { DISTRICTS } from '../../../constants/districts'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { useCoupleBookings } from '../../bookings/hooks/useCoupleBookings'
import { getDateChangeWarning } from '../../bookings/utils/coupleDateChangeWarning'
import { TASK_ERROR_CODES } from '../constants/taskErrorCodes'
import { useSaveWeddingDetails } from '../hooks/useSaveWeddingDetails'
import {
  weddingSchema,
  type WeddingFormInput,
  type WeddingFormValues,
} from '../schemas/weddingSchema'
import type { WeddingDetails } from '../types/wedding'
import { rejectHalfTypedDate } from '../utils/halfTypedDate'

const FIELDS = ['weddingDate', 'venueName', 'district'] as const

const resolver = rejectHalfTypedDate(zodResolver(weddingSchema), 'weddingDate')

const toFormInput = (details: WeddingDetails): WeddingFormInput => ({
  weddingDate: details.weddingDate ?? '',
  venueName: details.venueName ?? '',
  district: details.district ?? '',
})

// Render it only with loaded details: saving an empty form would clear them
export default function WeddingDetailsForm({ details }: { details: WeddingDetails }) {
  const saveWedding = useSaveWeddingDetails()
  const bookings = useCoupleBookings()
  const [formError, setFormError] = useState<string | null>(null)
  // A new date waiting for the couple's OK
  const [toConfirm, setToConfirm] = useState<{ values: WeddingFormValues; warning: string } | null>(
    null,
  )
  const wasConfirming = useRef(false)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setFocus,
    setValue,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<WeddingFormInput, unknown, WeddingFormValues>({
    resolver,
    defaultValues: toFormInput(details),
  })

  // Save was disabled when the pop-up opened, so the focus has nowhere to go back to
  useEffect(() => {
    if (toConfirm) wasConfirming.current = true
    else if (wasConfirming.current) {
      wasConfirming.current = false
      setFocus('weddingDate')
    }
  }, [toConfirm, setFocus])

  const save = async (values: WeddingFormValues) => {
    setFormError(null)
    try {
      const saved = await saveWedding.mutateAsync(values)
      reset(toFormInput(saved))
      notify.success('Wedding details saved')
    } catch (error) {
      if (getErrorCode(error) === TASK_ERROR_CODES.WEDDING_DATE_HAS_OPEN_REQUESTS) {
        // Only the date goes back; what they typed for the venue stays
        setValue('weddingDate', details.weddingDate ?? '')
        setError('weddingDate', {
          type: 'server',
          message: `${getErrorMessage(error)} Nothing was saved, including your venue.`,
        })
      } else if (applyFieldErrors(error, setError, FIELDS)) {
        // One wrong field stops the whole save (LP)
        setFormError('Nothing was saved. Check the marked fields and try again.')
        return
      } else {
        setFormError(getErrorMessage(error))
      }
    }
    // Save was disabled and lost the focus
    setFocus('weddingDate')
  }

  const onSubmit = async (values: WeddingFormValues) => {
    // Clearing the date needs no warning: the backend refuses it with open requests
    if (values.weddingDate !== null && values.weddingDate !== details.weddingDate) {
      // Asked again now, a vendor may just have accepted
      const latest = await bookings.refetch()
      const warning = getDateChangeWarning(latest.isError ? undefined : latest.data)
      if (warning) {
        setFormError(null)
        setToConfirm({ values, warning })
        return
      }
    }
    await save(values)
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      {formError && <FormAlert>{formError}</FormAlert>}

      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        <FormField
          label="Wedding date (optional)"
          hint="Leave it empty if you haven't decided yet."
          error={errors.weddingDate?.message}
        >
          <Input
            type="date"
            {...register('weddingDate', {
              // Clearing a half-typed date sends no change event
              onBlur: () => {
                if (errors.weddingDate) void trigger('weddingDate')
              },
            })}
          />
        </FormField>

        <FormField label="Venue name (optional)" error={errors.venueName?.message}>
          <Input autoComplete="off" placeholder="e.g. Lagoon View Ballroom" {...register('venueName')} />
        </FormField>

        <FormField label="District (optional)" error={errors.district?.message}>
          <Select placeholder="Not decided yet" options={DISTRICTS} {...register('district')} />
        </FormField>
      </div>

      <Button type="submit" isLoading={isSubmitting} className="self-start">
        Save wedding details
      </Button>

      {toConfirm && (
        <ConfirmModal
          open
          onClose={() => setToConfirm(null)}
          icon={CalendarClock}
          title="Change your wedding date?"
          message={toConfirm.warning}
          confirmLabel="Change date"
          cancelLabel="Go back"
          // save shows its own errors in the form
          onConfirm={() => save(toConfirm.values)}
        />
      )}
    </form>
  )
}
