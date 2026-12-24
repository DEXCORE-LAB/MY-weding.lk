import { useId, useState } from 'react'
import { useNavigate } from 'react-router'
import { Check, ListChecks, Pencil, Store, Trash2 } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ButtonLink from '../../../components/ui/ButtonLink'
import ConfirmModal from '../../../components/ui/ConfirmModal'
import { ROUTES } from '../../../constants/routes'
import { rememberBookingTask } from '../../bookings/utils/coupleBookingTask'
import { useChangeTaskStatus } from '../hooks/useChangeTaskStatus'
import { useDeleteTask } from '../hooks/useDeleteTask'
import { useMarkTaskDone } from '../hooks/useMarkTaskDone'
import { useVendorCategoryNames } from '../hooks/useVendorCategoryNames'
import type { Task } from '../types/task'
import { getMarkDoneBlock, isStatusLocked, STATUS_LOCK_REASON } from '../utils/statusLock'
import { canDeleteTask } from '../utils/taskMoves'
import ChangeStatusModal from './ChangeStatusModal'
import TaskFormModal from './TaskFormModal'

type TaskActionsProps = {
  task: Task
  // The task list with its chip, opened when the task is gone
  backTo: string
  // "Mark as done" disappears once it worked, so the page moves the focus
  onDone: () => void
}

// Buttons on the details page. Blocked ones are aria-disabled, not disabled: they stay
// focusable so the reason is read out
export default function TaskActions({ task, backTo, onDone }: TaskActionsProps) {
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [changingStatus, setChangingStatus] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const statusReasonId = useId()
  const deleteReasonId = useId()

  // replace: the browser's Back shouldn't land on a deleted task
  const onGone = () => void navigate(backTo, { replace: true })
  const markDone = useMarkTaskDone({ onDone, onGone })
  const changeStatus = useChangeTaskStatus({ onGone })
  const deleteTask = useDeleteTask({ onGone })

  const isDone = task.status === 'COMPLETED'
  const locked = isStatusLocked(task)
  const doneBlocked = isDone ? null : getMarkDoneBlock(task)
  // One line for both status buttons; a done task with a package only has "Change status"
  const statusReason = locked ? STATUS_LOCK_REASON : doneBlocked
  const deletable = canDeleteTask(task)

  const { categories } = useVendorCategoryNames()
  // Missing when the task has no category, or it's no longer offered
  const category = categories.data?.find((c) => c.id === task.vendorCategoryId)
  const canFindVendor = task.status === 'NO_VENDOR' && category !== undefined

  return (
    <div className="flex shrink-0 flex-col items-start gap-2 xl:items-end">
      <div className="flex flex-wrap gap-3">
        {canFindVendor && (
          <ButtonLink
            to={`${ROUTES.COUPLE_VENDORS}?category=${encodeURIComponent(category.code)}`}
            variant="outline"
            leftIcon={<Store />}
            // The booking pop-up then starts with this task
            onClick={() => rememberBookingTask(task.id)}
          >
            Find a vendor
          </ButtonLink>
        )}
        {!isDone && (
          <Button
            leftIcon={<Check />}
            aria-disabled={doneBlocked !== null || undefined}
            aria-describedby={doneBlocked ? statusReasonId : undefined}
            className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-primary"
            isLoading={markDone.isPending}
            onClick={() => {
              if (!doneBlocked) markDone.mutate(task)
            }}
          >
            Mark as done
          </Button>
        )}
        <Button
          variant="outline"
          leftIcon={<ListChecks />}
          aria-disabled={locked || undefined}
          aria-describedby={locked ? statusReasonId : undefined}
          className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-transparent"
          onClick={() => {
            if (!locked) setChangingStatus(true)
          }}
        >
          Change status
        </Button>
        <Button variant="outline" leftIcon={<Pencil />} onClick={() => setEditing(true)}>
          Edit task
        </Button>
        <Button
          variant="danger"
          leftIcon={<Trash2 />}
          aria-disabled={!deletable || undefined}
          aria-describedby={deletable ? undefined : deleteReasonId}
          className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:brightness-100"
          onClick={() => {
            if (deletable) setConfirming(true)
          }}
        >
          Delete task
        </Button>
      </div>
      {statusReason && (
        <p id={statusReasonId} className="text-small text-fg-secondary">
          {statusReason}
        </p>
      )}
      {!deletable && (
        <p id={deleteReasonId} className="text-small text-fg-secondary">
          {task.status === 'AWAITING_VENDOR' || task.status === 'AWAITING_PAYMENT'
            ? "This task can't be deleted yet. Cancel the booking request first."
            : "This task has a vendor package, so it can't be deleted."}
        </p>
      )}

      {changingStatus && (
        <ChangeStatusModal
          task={task}
          onClose={() => setChangingStatus(false)}
          onSave={(request) => changeStatus.mutateAsync({ task, request })}
        />
      )}
      <TaskFormModal open={editing} onClose={() => setEditing(false)} task={task} />
      {/* Stays open if the refreshed task turns out to have a package */}
      <ConfirmModal
        open={confirming}
        onClose={() => setConfirming(false)}
        variant="danger"
        title="Delete this task?"
        message={`"${task.title}" will be removed from your task list. This can't be undone.`}
        confirmLabel="Delete"
        onConfirm={() => deleteTask.mutateAsync(task)}
      />
    </div>
  )
}
