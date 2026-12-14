import type { Task } from '../types/task'
import TaskRow from './TaskRow'

type TaskListProps = {
  tasks: Task[]
  categoryNames: Map<number, string>
  onDone?: (task: Task) => void
}

// Backend order; no reordering in SMW-108
export default function TaskList({ tasks, categoryNames, onDone }: TaskListProps) {
  return (
    <ul className="flex flex-col gap-3">
      {tasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          categoryName={
            task.vendorCategoryId === null ? undefined : categoryNames.get(task.vendorCategoryId)
          }
          onDone={onDone}
        />
      ))}
    </ul>
  )
}
