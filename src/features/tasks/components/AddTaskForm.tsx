import { useId, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { ListPlus, Plus } from 'lucide-react'
import Checkbox from '../../../components/form/Checkbox'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Input from '../../../components/form/Input'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import { ROUTES } from '../../../constants/routes'
import { notify } from '../../../lib/notify'
import { applyFieldErrors } from '../../../utils/applyFieldErrors'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { taskFilterQuery } from '../constants/taskStatus'
import { ExternalVendorNotAddedError, useCreateTask } from '../hooks/useCreateTask'
import { planningKeys } from '../hooks/planningKeys'
import { useTaskFilter } from '../hooks/useTaskFilter'
import {
  addTaskSchema,
  type AddTaskFormInput,
  type AddTaskFormValues,
} from '../schemas/taskSchema'
import { rejectHalfTypedDate } from '../utils/halfTypedDate'
import {
  BUDGET_CATEGORY_GONE,
  getTaskFieldError,
  TASK_REQUEST_FIELDS,
} from '../utils/taskFormErrors'
import ExternalVendorFields from './ExternalVendorFields'
import TaskCommonFields from './TaskCommonFields'
import VendorCategoryField from './VendorCategoryField'

const resolver = rejectHalfTypedDate(zodResolver(addTaskSchema), 'dueDate')

const DEFAULT_VALUES: AddTaskFormInput = {
  title: '',
  selfTask: false,
  vendorCategoryId: '',
  addVendorManually: false,
  externalVendorName: '',
  externalVendorContact: '',
  externalPrice: '',
  dueDate: '',
  estimatedCost: '',
  budgetCategoryId: '',
}

// Top to bottom, hidden ones too
const FIELDS = [
  'title',
  'selfTask',
  'vendorCategoryId',
  'addVendorManually',
  'externalVendorName',
  'externalVendorContact',
  'externalPrice',
  'dueDate',
  'estimatedCost',
  'budgetCategoryId',
] as const

type AddTaskFormProps = {
  onClose: () => void
}

// "Add a custom task". Hidden fields stay in the form (not sent), so unticking brings them back
export default function AddTaskForm({ onClose }: AddTaskFormProps) {
  const formId = useId()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const createTask = useCreateTask()
  const { filter } = useTaskFilter()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    trigger,
    control,
    formState: { errors, isSubmitting },
  } = useForm<AddTaskFormInput, unknown, AddTaskFormValues>({
    resolver,
    defaultValues: DEFAULT_VALUES,
  })

  // The focus goes to the first wrong field in this order, not in the order they appeared
  FIELDS.forEach((name) => register(name))

  const selfTask = useWatch({ control, name: 'selfTask' })
  const addVendorManually = useWatch({ control, name: 'addVendorManually' })
  const externalPrice = useWatch({ control, name: 'externalPrice' })
  const estimatedCost = useWatch({ control, name: 'estimatedCost' })

  const showError = (error: unknown) => {
    if (applyFieldErrors(error, setError, TASK_REQUEST_FIELDS)) return

    const fieldError = getTaskFieldError(error)
    if (fieldError) {
      setError(fieldError.field, { type: 'server', message: fieldError.message }, { shouldFocus: true })
      return
    }

    // No task yet, so a 404 can only be the budget category (deleted in another tab)
    if (getErrorStatus(error) === 404) {
      setValue('budgetCategoryId', '')
      setError('budgetCategoryId', { type: 'server', message: BUDGET_CATEGORY_GONE }, { shouldFocus: true })
      void queryClient.invalidateQueries({ queryKey: planningKeys.categories() })
      return
    }

    setFormError(getErrorMessage(error))
  }

  // isSubmitting disables Add task for both calls, so a double click or a second Enter
  // can't submit again (Enter does nothing while the submit button is disabled)
  const onSubmit = async (values: AddTaskFormValues) => {
    setFormError(null)
    try {
      const saved = await createTask.mutateAsync(values)
      notify.success(`"${saved.title}" added`)
      onClose()
    } catch (error) {
      if (error instanceof ExternalVendorNotAddedError) {
        // The task is kept (LP): the outside vendor can be added on its page
        notify.error("Task saved, but the outside vendor wasn't added. Try again from the task page.")
        onClose()
        navigate(ROUTES.coupleTaskDetail(error.task.id) + taskFilterQuery(filter))
        return
      }
      showError(error)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      icon={ListPlus}
      title="Add a custom task"
      description="Add anything that isn't in our suggested task list."
      dismissible={!isSubmitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form={formId} leftIcon={<Plus />} isLoading={isSubmitting}>
            Add task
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
          <Checkbox label="Self task (no vendor needed)" {...register('selfTask')} />

          {!selfTask && (
            <>
              <VendorCategoryField
                registration={register('vendorCategoryId')}
                error={errors.vendorCategoryId?.message}
              />
              <Checkbox label="Add vendor manually" {...register('addVendorManually')} />

              {addVendorManually && (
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
            </>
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
