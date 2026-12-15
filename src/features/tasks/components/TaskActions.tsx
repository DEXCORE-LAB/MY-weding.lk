import { useId, useState } from 'react'
import { useNavigate } from 'react-router'
import { Pencil, Trash2 } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ConfirmModal from '../../../components/ui/ConfirmModal'
import { useDeleteTask } from '../hooks/useDeleteTask'
import type { Task } from '../types/task'
import { canDeleteTask } from '../utils/taskMoves'
import TaskFormModal from './TaskFormModal'

type TaskActionsProps = {
  task: Task
  // The task list with its chip, opened after a delete
  backTo: string
}

// Edit and delete on the details page
export default function TaskActions({ task, backTo }: TaskActionsProps) {
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const reasonId = useId()
  // replace: the browser's Back shouldn't land on a deleted task
  const deleteTask = useDeleteTask({ onGone: () => void navigate(backTo, { replace: true }) })

  const deletable = canDeleteTask(task)

  return (
    <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" leftIcon={<Pencil />} onClick={() => setEditing(true)}>
          Edit task
        </Button>
        {/* aria-disabled, not disabled: stays focusable so the reason is read out */}
        <Button
          variant="danger"
          leftIcon={<Trash2 />}
          aria-disabled={!deletable || undefined}
          aria-describedby={deletable ? undefined : reasonId}
          className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:brightness-100"
          onClick={() => {
            if (deletable) setConfirming(true)
          }}
        >
          Delete task
        </Button>
      </div>
      {!deletable && (
        <p id={reasonId} className="text-small text-fg-secondary sm:max-w-xs sm:text-right">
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
