import { useId, useRef, useState, type FormEvent } from 'react'
import { CalendarHeart } from 'lucide-react'
import FormAlert from '../../../components/form/FormAlert'
import FormField from '../../../components/form/FormField'
import Select from '../../../components/form/Select'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Modal from '../../../components/ui/Modal'
import { ROUTES } from '../../../constants/routes'
import { notify } from '../../../lib/notify'
import { formatPrice } from '../../../utils/formatPrice'
import { useTasks } from '../../tasks/hooks/useTasks'
import { useWeddingDetails } from '../../tasks/hooks/useWeddingDetails'
import { formatDate } from '../../tasks/utils/formatDate'
import { getRequestErrorText, getWeddingDateProblem } from '../constants/coupleBookingErrors'
import { useRequestCoupleBooking } from '../hooks/useRequestCoupleBooking'
import { forgetBookingTask, getBookingTask } from '../utils/coupleBookingTask'

const DATE_PROBLEMS = {
  required: 'Add your wedding date before sending a booking request.',
  passed: 'Your wedding date has already passed. Change it before sending a booking request.',
}

export type BookablePackage = {
  id: number
  name: string
  price: number
  vendorName: string
  category: { id: number; name: string }
}

type CoupleRequestBookingModalProps = {
  bookablePackage: BookablePackage
  onClose: () => void
}

// Render it only while open, so every opening starts fresh
export default function CoupleRequestBookingModal({
  bookablePackage,
  onClose,
}: CoupleRequestBookingModalProps) {
  const { id: packageId, name, price, vendorName, category } = bookablePackage
  const formId = useId()
  const selectRef = useRef<HTMLSelectElement>(null)
  const tasks = useTasks()
  const wedding = useWeddingDetails()
  const requestBooking = useRequestCoupleBooking()
  const [cameFrom] = useState(getBookingTask)
  const [chosen, setChosen] = useState<string | null>(null)
  const [taskError, setTaskError] = useState<string>()
  const [formError, setFormError] = useState<string | null>(null)
  const [serverDateProblem, setServerDateProblem] = useState<'required' | 'passed' | null>(null)
  // Own state: it turns the button off right away, so a double click sends one request
  const [sending, setSending] = useState(false)

  const options = (tasks.data ?? [])
    .filter((task) => task.status === 'NO_VENDOR' && task.vendorCategoryId === category.id)
    .map((task) => ({ value: String(task.id), label: task.title }))
  const isOption = (value: string | null) => options.some((option) => option.value === value)

  // The couple's choice, else the task they came from, else the only one there is
  let taskId = ''
  if (chosen !== null) taskId = isOption(chosen) ? chosen : ''
  else if (cameFrom !== null && isOption(cameFrom)) taskId = cameFrom
  else if (options.length === 1) taskId = options[0].value

  // If the date can't load, the backend still checks it
  const weddingDate = wedding.data?.weddingDate
  const dateProblem = serverDateProblem ?? (weddingDate === null ? 'required' : null)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (sending) return
    if (taskId === '') {
      setTaskError('Choose a task')
      selectRef.current?.focus()
      return
    }

    setSending(true)
    setFormError(null)
    try {
      await requestBooking.mutateAsync({ taskId: Number(taskId), packageId })
      forgetBookingTask()
      onClose()
      notify.success(`Booking request sent to ${vendorName}`)
    } catch (error) {
      setSending(false)
      const problem = getWeddingDateProblem(error)
      if (problem) {
        setServerDateProblem(problem)
      } else {
        setFormError(getRequestErrorText(error))
        selectRef.current?.focus()
      }
    }
  }

  let content
  let action
  if (tasks.isPending || wedding.isPending) {
    content = <Loader centered label="Loading your tasks" />
  } else if (dateProblem) {
    content = <FormAlert variant="info">{DATE_PROBLEMS[dateProblem]}</FormAlert>
    action = <ButtonLink to={ROUTES.COUPLE_PROFILE}>Go to your profile</ButtonLink>
  } else if (!tasks.data) {
    content = (
      <ErrorState
        title="Couldn't load your tasks"
        titleAs="h3"
        error={tasks.error}
        onRetry={tasks.refetch}
        isRetrying={tasks.isFetching}
      />
    )
  } else if (options.length === 0) {
    content = (
      <div className="flex flex-col gap-4">
        {formError && <FormAlert>{formError}</FormAlert>}
        <p className="text-fg">
          You have no task that still needs a vendor in &quot;{category.name}&quot;. Add one to your
          task list first, then come back here.
        </p>
      </div>
    )
    action = <ButtonLink to={ROUTES.COUPLE_TASKS}>Go to your tasks</ButtonLink>
  } else {
    content = (
      <form id={formId} noValidate onSubmit={onSubmit} className="flex flex-col gap-5 pb-2">
        {formError && <FormAlert>{formError}</FormAlert>}
        <dl className="flex flex-col gap-2 rounded-card-sm bg-subtle p-4">
          <div className="flex justify-between gap-4">
            <dt className="text-fg-secondary">Price</dt>
            <dd className="text-right font-medium text-fg">{formatPrice(price)}</dd>
          </div>
          {weddingDate && (
            <div className="flex justify-between gap-4">
              <dt className="text-fg-secondary">Wedding date</dt>
              <dd className="text-right font-medium text-fg">{formatDate(weddingDate)}</dd>
            </div>
          )}
        </dl>
        <FormField
          label="Which task is this for?"
          hint="The vendor can accept or decline. You can cancel your request before payment."
          error={taskError}
        >
          <Select
            ref={selectRef}
            data-autofocus
            placeholder="Choose a task"
            options={options}
            value={taskId}
            onChange={(event) => {
              setChosen(event.target.value)
              setTaskError(undefined)
            }}
          />
        </FormField>
      </form>
    )
    action = (
      <Button type="submit" form={formId} isLoading={sending}>
        Send request
      </Button>
    )
  }

  return (
    <Modal
      open
      onClose={onClose}
      icon={CalendarHeart}
      title="Request booking"
      description={`${name} from ${vendorName}`}
      dismissible={!sending}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={sending}>
            Cancel
          </Button>
          {action}
        </>
      }
    >
      {content}
    </Modal>
  )
}
