import { Link, useParams } from 'react-router'
import { ArrowLeft, SearchX } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import { ROUTES } from '../../../constants/routes'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import TaskActions from '../components/TaskActions'
import TaskDetails from '../components/TaskDetails'
import TaskDetailsSkeleton from '../components/TaskDetailsSkeleton'
import TaskStatusBadge from '../components/TaskStatusBadge'
import { taskFilterQuery } from '../constants/taskStatus'
import { parseTaskId, useTask } from '../hooks/useTask'
import { useTaskFilter } from '../hooks/useTaskFilter'

// /couple/tasks/:taskId (SMW-108)
export default function TaskDetailsPage() {
  const { taskId } = useParams()
  // The list's chip, carried here in the URL
  const { filter } = useTaskFilter()
  const id = parseTaskId(taskId)
  const task = useTask(id)

  const backTo = ROUTES.COUPLE_TASKS + taskFilterQuery(filter)

  // Another couple's task is a 404 too
  if (id === null || getErrorStatus(task.error) === 404) {
    return (
      <PageContainer className="py-10">
        <h1 className="sr-only">Task details</h1>
        <EmptyState
          icon={SearchX}
          title="Task not found"
          description="It may have been deleted, or the link is wrong."
          actionSlot={<ButtonLink to={backTo}>Back to tasks</ButtonLink>}
        />
      </PageContainer>
    )
  }

  return (
    <PageContainer className="flex flex-col gap-6 py-10">
      <Link
        to={backTo}
        className="inline-flex items-center gap-1.5 self-start rounded-input text-body font-medium text-fg-brand hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
      >
        <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
        Back to tasks
      </Link>

      {task.data ? (
        <>
          <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 flex-col items-start gap-2">
              <h1 className="max-w-full text-h2 break-words text-fg">{task.data.title}</h1>
              <TaskStatusBadge task={task.data} />
            </div>
            <TaskActions task={task.data} backTo={backTo} />
          </header>
          <TaskDetails task={task.data} />
        </>
      ) : (
        <>
          {/* The task title is the h1 once it loads */}
          <h1 className="sr-only">Task details</h1>
          {task.isError ? (
            <ErrorState
              title="Couldn't load this task"
              error={task.error}
              onRetry={task.refetch}
              isRetrying={task.isFetching}
            />
          ) : (
            <TaskDetailsSkeleton />
          )}
        </>
      )}
    </PageContainer>
  )
}
