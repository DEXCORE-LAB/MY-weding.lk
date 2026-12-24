import type { Task } from '../types/task'
import TaskRow from './TaskRow'

type TaskListProps = {
  tasks: Task[]
  // undefined while the names load, or if they failed
  getCategoryText: (id: number) => string | undefined
  // Vendor of a task with a package; undefined while the bookings load
  getBookedVendor: (task: Task) => string | undefined
  onDone?: (task: Task) => void
}

// Backend order; no reordering in SMW-108
export default function TaskList({ tasks, getCategoryText, getBookedVendor, onDone }: TaskListProps) {
  return (
    <ul className="divide-y divide-line-default border-t border-line-default">
      {tasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          categoryName={
            task.vendorCategoryId === null ? undefined : getCategoryText(task.vendorCategoryId)
          }
          bookedVendor={getBookedVendor(task)}
          onDone={onDone}
        />
      ))}
    </ul>
  )
}
