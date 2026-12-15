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
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { STATUS_CHANGED_ELSEWHERE, TASK_ERROR_CODES } from '../constants/taskErrorCodes'
import { getTaskStatusLabel } from '../constants/taskStatus'
import { changeStatusSchema, type ChangeStatusFormValues } from '../schemas/changeStatusSchema'
import type { Task, TaskStatusRequest } from '../types/task'
import { STATUS_LOCK_REASON } from '../utils/statusLock'
import { findStatusOption, getStatusOptions } from '../utils/statusOptions'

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

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    clearErrors,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ChangeStatusFormValues>({
    resolver: zodResolver(changeStatusSchema),
    defaultValues: { status: startStatus },
  })
  const chosen = findStatusOption(options, useWatch({ control, name: 'status' }))

  // The task changed under the dialog, so the options did too: choose again
  useEffect(() => {
    setValue('status', startStatus)
    clearErrors('status')
  }, [task.status, startStatus, setValue, clearErrors])

  // Save loses focus while it's disabled, so put it somewhere useful
  useEffect(() => {
    if (locked) closeRef.current?.focus()
    else if (formError) setFocus('status')
  }, [locked, formError, setFocus])

  const onSubmit = async ({ status }: ChangeStatusFormValues) => {
    const option = findStatusOption(options, status)
    if (!option) return
    setFormError(null)
    try {
      const saved = await onSave(option.request)
      onClose()
      notify.success(option.toast(saved.title))
    } catch (error) {
      // Task is gone: the hook shows the toast and leaves the page
      if (getErrorStatus(error) === 404) onClose()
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
            {chosen?.deletesVendor && (
              <FormAlert>The vendor's name, contact and price will be deleted.</FormAlert>
            )}
          </form>
        )}
      </div>
    </Modal>
  )
}
