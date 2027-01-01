import { useId, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { Pencil } from 'lucide-react'
import Checkbox from '../../../components/form/Checkbox'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { useBudgetCategories } from '../hooks/useBudgetCategories'
import { planningKeys } from '../hooks/planningKeys'
import { useUpdateTask } from '../hooks/useUpdateTask'
import {
  editTaskSchema,
  type EditTaskFormInput,
  type EditTaskFormValues,
} from '../schemas/taskSchema'
import type { Task } from '../types/task'
import { rejectHalfTypedDate } from '../utils/halfTypedDate'
import { toMoneyInput } from '../utils/moneyInput'
import {
  BUDGET_CATEGORY_GONE,
  getTaskFieldError,
  TASK_REQUEST_FIELDS,
} from '../utils/taskFormErrors'
import { canChangeVendorCategory, canToggleSelfTask } from '../utils/taskMoves'
import TaskCommonFields from './TaskCommonFields'
import VendorCategoryField from './VendorCategoryField'

const resolver = rejectHalfTypedDate(zodResolver(editTaskSchema), 'dueDate')

// Top to bottom, hidden ones too
const FIELDS = [
  'title',
  'selfTask',
  'vendorCategoryId',
  'dueDate',
  'estimatedCost',
  'budgetCategoryId',
] as const

const DEFAULT_TASK = 'This is a default task.'
const DEFAULT_TASK_LOCK = 'To change this, delete the task and add your own.'
const PACKAGE_LOCK = 'Locked while a vendor package is selected'

function toFormValues(task: Task): EditTaskFormInput {
  return {
    title: task.title,
    selfTask: task.vendorCategoryId === null,
    vendorCategoryId: task.vendorCategoryId === null ? '' : String(task.vendorCategoryId),
    budgetCategoryId: task.budgetCategoryId === null ? '' : String(task.budgetCategoryId),
    estimatedCost: toMoneyInput(task.estimatedCost),
    dueDate: task.dueDate ?? '',
  }
}

type EditTaskFormProps = {
  task: Task
  onClose: () => void
}

// PUT sends every field. Status, outside vendor and package never change here (Steps 4-5)
export default function EditTaskForm({ task, onClose }: EditTaskFormProps) {
  const formId = useId()
  const selfTaskHintId = useId()
  const queryClient = useQueryClient()
  const updateTask = useUpdateTask()
  const budgetCategories = useBudgetCategories()
  const [formError, setFormError] = useState<string | null>(null)

  const { defaultTask } = task
  const locked = !canChangeVendorCategory(task)
  const canToggle = !defaultTask && canToggleSelfTask(task)

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    getValues,
    trigger,
    control,
    formState: { errors, isSubmitting },
  } = useForm<EditTaskFormInput, unknown, EditTaskFormValues>({
    resolver,
    defaultValues: toFormValues(task),
  })

  // The focus goes to the first wrong field in this order, not in the order they appeared
  FIELDS.forEach((name) => register(name))

  const selfTask = useWatch({ control, name: 'selfTask' })
  const estimatedCost = useWatch({ control, name: 'estimatedCost' })

  // With a vendor category the reason is under the select, so it isn't shown twice
  let selfTaskHint: string | undefined
  if (defaultTask) selfTaskHint = selfTask ? `${DEFAULT_TASK} ${DEFAULT_TASK_LOCK}` : DEFAULT_TASK
  else if (!canToggle) selfTaskHint = 'Remove the vendor first'

  let lockReason: string | undefined
  if (locked) lockReason = defaultTask ? DEFAULT_TASK_LOCK : PACKAGE_LOCK

  const taskGone = async () => {
    notify.error('This task no longer exists.')
    queryClient.removeQueries({ queryKey: planningKeys.taskDetail(task.id) })
    onClose()
    await queryClient.invalidateQueries({ queryKey: planningKeys.taskList() })
  }

  const showError = async (error: unknown, sentBudgetCategoryId: number | null) => {
    if (applyFieldErrors(error, setError, TASK_REQUEST_FIELDS)) return

    const fieldError = getTaskFieldError(error)
    // With Self task ticked the select is hidden, so show it at the top instead
    if (fieldError?.field === 'vendorCategoryId' && !getValues('selfTask')) {
      setError('vendorCategoryId', { type: 'server', message: fieldError.message }, { shouldFocus: true })
      return
    }

    // Both "task not found" and "budget category not found" are 404 with no code.
    // The task is checked first; fresh categories tell the two apart
    if (getErrorStatus(error) === 404) {
      if (sentBudgetCategoryId === null) {
        await taskGone()
        return
      }
      const fresh = await budgetCategories.refetch()
      if (fresh.data && !fresh.data.some((c) => c.id === sentBudgetCategoryId)) {
        setValue('budgetCategoryId', '')
        setError('budgetCategoryId', { type: 'server', message: BUDGET_CATEGORY_GONE }, { shouldFocus: true })
        return
      }
      if (fresh.data) {
        await taskGone()
        return
      }
    }

    setFormError(getErrorMessage(error))
  }

  const onSubmit = async (values: EditTaskFormValues) => {
    setFormError(null)
    // A locked category is sent exactly as it is, whatever the select holds
    const body = locked ? { ...values, vendorCategoryId: task.vendorCategoryId } : values
    try {
      const saved = await updateTask.mutateAsync({ id: task.id, body })
      notify.success(`"${saved.title}" saved`)
      onClose()
    } catch (error) {
      await showError(error, body.budgetCategoryId)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      icon={Pencil}
      title="Edit task"
      dismissible={!isSubmitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form={formId} isLoading={isSubmitting}>
            Save changes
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

        <FormField label="Task name" error={errors.title?.message}>
          <Input data-autofocus autoComplete="off" {...register('title')} />
        </FormField>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-3 text-body font-semibold text-fg">Who will handle it?</legend>
          <div className="flex flex-col gap-1.5">
            <Checkbox
              label="Self task (no vendor needed)"
              aria-describedby={selfTaskHint ? selfTaskHintId : undefined}
              // Only shown on a default task: a disabled box that's registered reads as not ticked
              {...(defaultTask ? { checked: selfTask, readOnly: true } : register('selfTask'))}
              disabled={!canToggle}
            />
            {selfTaskHint && (
              // ml-7 = box + gap, like the Checkbox error
              <p id={selfTaskHintId} className="ml-7 text-small text-fg-secondary">
                {selfTaskHint}
              </p>
            )}
          </div>

          {!selfTask && (
            <VendorCategoryField
              registration={register('vendorCategoryId')}
              error={errors.vendorCategoryId?.message}
              lockReason={lockReason}
              currentId={task.vendorCategoryId}
            />
          )}
        </fieldset>

        <TaskCommonFields
          dueDate={{
            registration: register('dueDate', {
              // Clearing a half-typed date sends no change event
              onBlur: () => {
                if (errors.dueDate) void trigger('dueDate')
              },
            }),
            error: errors.dueDate?.message,
          }}
          estimatedCost={{
            registration: register('estimatedCost'),
            error: errors.estimatedCost?.message,
            value: estimatedCost,
          }}
          budgetCategoryId={{
            registration: register('budgetCategoryId'),
            error: errors.budgetCategoryId?.message,
          }}
        />
      </form>
    </Modal>
  )
}
