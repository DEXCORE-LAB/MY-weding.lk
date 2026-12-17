import type { Task } from '../types/task'
import TaskRow from './TaskRow'

type TaskListProps = {
  tasks: Task[]
  // undefined while the names load, or if they failed
  getCategoryText: (id: number) => string | undefined
  onDone?: (task: Task) => void
}

// Backend order; no reordering in SMW-108
export default function TaskList({ tasks, getCategoryText, onDone }: TaskListProps) {
  return (
    <ul className="flex flex-col gap-3">
      {tasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          categoryName={
            task.vendorCategoryId === null ? undefined : getCategoryText(task.vendorCategoryId)
          }
          onDone={onDone}
        />
      ))}
    </ul>
  )
}
