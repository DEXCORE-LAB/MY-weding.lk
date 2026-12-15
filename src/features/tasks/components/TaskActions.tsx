import { useId, useState } from 'react'
import { useNavigate } from 'react-router'
import { Check, Pencil, Trash2 } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ConfirmModal from '../../../components/ui/ConfirmModal'
import { useDeleteTask } from '../hooks/useDeleteTask'
import { useMarkTaskDone } from '../hooks/useMarkTaskDone'
import type { Task } from '../types/task'
import { getMarkDoneBlock } from '../utils/statusLock'
import { canDeleteTask } from '../utils/taskMoves'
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
  const [confirming, setConfirming] = useState(false)
  const doneReasonId = useId()
  const deleteReasonId = useId()

  // replace: the browser's Back shouldn't land on a deleted task
  const onGone = () => void navigate(backTo, { replace: true })
  const markDone = useMarkTaskDone({ onDone, onGone })
  const deleteTask = useDeleteTask({ onGone })

  const isDone = task.status === 'COMPLETED'
  const doneBlocked = isDone ? null : getMarkDoneBlock(task)
  const deletable = canDeleteTask(task)

  return (
    <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
      <div className="flex flex-wrap gap-3">
        {!isDone && (
          <Button
            leftIcon={<Check />}
            aria-disabled={doneBlocked !== null || undefined}
            aria-describedby={doneBlocked ? doneReasonId : undefined}
            className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-primary"
            isLoading={markDone.isPending}
            onClick={() => {
              if (!doneBlocked) markDone.mutate(task)
            }}
          >
            Mark as done
          </Button>
        )}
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
      {doneBlocked && (
        <p id={doneReasonId} className="text-small text-fg-secondary">
          {doneBlocked}
        </p>
      )}
      {!deletable && (
        <p id={deleteReasonId} className="text-small text-fg-secondary">
          This task has a vendor package, so it can't be deleted.
        </p>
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
