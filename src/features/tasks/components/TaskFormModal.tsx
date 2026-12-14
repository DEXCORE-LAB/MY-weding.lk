import type { Task } from '../types/task'
import AddTaskForm from './AddTaskForm'
import EditTaskForm from './EditTaskForm'

type TaskFormModalProps = {
  open: boolean
  onClose: () => void
  // Given = edit this task; left out = add a new one
  task?: Task
}

// Mounted only while open, so every opening starts with a fresh form.
// Focus goes back to the opener when it unmounts (shared Modal)
export default function TaskFormModal({ open, onClose, task }: TaskFormModalProps) {
  if (!open) return null
  return task ? <EditTaskForm task={task} onClose={onClose} /> : <AddTaskForm onClose={onClose} />
}
