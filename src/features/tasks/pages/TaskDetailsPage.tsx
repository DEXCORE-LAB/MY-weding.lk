import { useParams } from 'react-router'

// Placeholder — Member 3 (later sprint)
export default function TaskDetailsPage() {
  const { taskId } = useParams()

  return (
    <section className="p-8">
      <h1 className="text-2xl font-semibold text-primary">Task Details</h1>
      <p className="mt-2 text-secondary">Coming soon</p>
      <p className="mt-2 text-tertiary">
        Task ID: <span className="font-medium text-accent">{taskId}</span>
      </p>
    </section>
  )
}
