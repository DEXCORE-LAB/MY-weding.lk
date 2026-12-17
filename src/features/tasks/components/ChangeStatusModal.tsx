import { useEffect, useId, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ListChecks } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Select from '../../../components/form/Select'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { STATUS_CHANGED_ELSEWHERE, TASK_ERROR_CODES } from '../constants/taskErrorCodes'
import { getTaskStatusLabel } from '../constants/taskStatus'
import { getChangeStatusSchema, type ChangeStatusFormValues } from '../schemas/changeStatusSchema'
import { externalVendorSchema, toExternalVendorRequest } from '../schemas/externalVendorSchema'
import type { Task, TaskStatusRequest } from '../types/task'
import { toMoneyInput } from '../utils/moneyInput'
import { STATUS_LOCK_REASON } from '../utils/statusLock'
import { findStatusOption, getStatusOptions } from '../utils/statusOptions'
import { EXTERNAL_VENDOR_FIELDS, getTaskFieldError } from '../utils/taskFormErrors'
import ExternalVendorFields from './ExternalVendorFields'

// The server's text for the first two can hold raw status names (LP)
function getStatusError(error: unknown) {
  switch (getErrorCode(error)) {
    case TASK_ERROR_CODES.TASK_STATUS_CHANGE_NOT_ALLOWED:
      return STATUS_CHANGED_ELSEWHERE
    case TASK_ERROR_CODES.EXTERNAL_VENDOR_FIELDS_NOT_ALLOWED:
      return "Couldn't save the change. Please try again."
    default:
      return getErrorMessage(error)
  }
}

type ChangeStatusModalProps = {
  task: Task
  onClose: () => void
  onSave: (request: TaskStatusRequest) => Promise<Task>
}

// Render it only while open, so every opening starts fresh
export default function ChangeStatusModal({ task, onClose, onSave }: ChangeStatusModalProps) {
  const formId = useId()
  const lockReasonId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const options = getStatusOptions(task)
  // Can happen while it's open, when a refused change refreshes the task
  const locked = options.length === 0
  // A single option is already chosen
  const startStatus = options.length === 1 ? options[0].request.status : ''
  // Empty unless the task has an outside vendor
  const savedName = task.externalVendorName ?? ''
  const savedContact = task.externalVendorContact ?? ''
  const savedPrice = toMoneyInput(task.externalPrice)

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    setFocus,
    clearErrors,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ChangeStatusFormValues>({
    resolver: zodResolver(
      getChangeStatusSchema((status) => !!findStatusOption(options, status)?.showsVendorFields),
    ),
    defaultValues: {
      status: startStatus,
      externalVendorName: savedName,
      externalVendorContact: savedContact,
      externalPrice: savedPrice,
    },
  })
  const chosen = findStatusOption(options, useWatch({ control, name: 'status' }))
  const externalPrice = useWatch({ control, name: 'externalPrice' })

  // The task changed under the dialog, so the options did too: start again
  useEffect(() => {
    setValue('status', startStatus)
    setValue('externalVendorName', savedName)
    setValue('externalVendorContact', savedContact)
    setValue('externalPrice', savedPrice)
    clearErrors()
  }, [task.status, startStatus, savedName, savedContact, savedPrice, setValue, clearErrors])

  // Save loses focus while it's disabled, so put it somewhere useful
  useEffect(() => {
    if (locked) closeRef.current?.focus()
    else if (formError) setFocus('status')
  }, [locked, formError, setFocus])

  // True if the error went under one of the vendor fields
  const showVendorFieldError = (error: unknown) => {
    if (applyFieldErrors(error, setError, EXTERNAL_VENDOR_FIELDS)) return true
    const fieldError = getTaskFieldError(error)
    if (fieldError?.field !== 'externalVendorName') return false
    setError(fieldError.field, { type: 'server', message: fieldError.message }, { shouldFocus: true })
    return true
  }

  const onSubmit = async (values: ChangeStatusFormValues) => {
    const option = findStatusOption(options, values.status)
    if (!option) return
    setFormError(null)
    try {
      const saved = await onSave(
        option.showsVendorFields
          ? toExternalVendorRequest(externalVendorSchema.parse(values))
          : option.request,
      )
      onClose()
      notify.success(option.toast(saved.title))
    } catch (error) {
      // Task is gone: the hook shows the toast and leaves the page
      if (getErrorStatus(error) === 404) onClose()
      else if (option.showsVendorFields && showVendorFieldError(error)) return
      else setFormError(getStatusError(error))
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      icon={ListChecks}
      title="Change status"
      description={task.title}
      dismissible={!isSubmitting}
      footer={
        locked ? (
          <Button
            ref={closeRef}
            variant="secondary"
            aria-describedby={lockReasonId}
            onClick={onClose}
          >
            Close
          </Button>
        ) : (
          <>
            <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button
              type="submit"
              form={formId}
              variant={chosen?.deletesVendor ? 'danger' : 'primary'}
              isLoading={isSubmitting}
            >
              Save
            </Button>
          </>
        )
      }
    >
      <div className="flex flex-col gap-5 pb-2">
        {/* role="status": read out when a refresh changes it */}
        <p role="status" className="text-body text-fg-secondary">
          Current status: {getTaskStatusLabel(task)}
        </p>

        {formError && <FormAlert>{formError}</FormAlert>}

        {locked ? (
          <p id={lockReasonId} className="text-body text-fg">
            {STATUS_LOCK_REASON}
          </p>
        ) : (
          <form
            id={formId}
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-5"
          >
            {/* So the line under the select is read out when it changes */}
            <div aria-live="polite">
              <FormField
                label="What do you want to do?"
                hint={chosen?.hint}
                error={errors.status?.message}
              >
                <Select
                  data-autofocus
                  placeholder={options.length > 1 ? 'Choose an option' : undefined}
                  options={options.map(({ label, request }) => ({ value: request.status, label }))}
                  {...register('status')}
                />
              </FormField>
            </div>
            {/* Hidden values stay in the form, so switching back shows them again */}
            {chosen?.showsVendorFields && (
              <ExternalVendorFields
                name={{
                  registration: register('externalVendorName'),
                  error: errors.externalVendorName?.message,
                }}
                contact={{
                  registration: register('externalVendorContact'),
                  error: errors.externalVendorContact?.message,
                }}
                price={{
                  registration: register('externalPrice'),
                  error: errors.externalPrice?.message,
                  value: externalPrice,
                }}
              />
            )}
            {chosen?.deletesVendor && (
              <FormAlert>The vendor's name, contact and price will be deleted.</FormAlert>
            )}
          </form>
        )}
      </div>
    </Modal>
  )
}
