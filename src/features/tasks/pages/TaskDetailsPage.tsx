import { useParams } from 'react-router'

// Placeholder — Member 3 (later sprint)
export default function TaskDetailsPage() {
  const { taskId } = useParams()

  return (
    <section className="p-8">
      <h1 className="text-h2 font-semibold text-fg">Task Details</h1>
      <p className="mt-2 text-fg-secondary">Coming soon</p>
      <p className="mt-2 text-fg-tertiary">
        Task ID: <span className="font-medium text-fg-accent">{taskId}</span>
      </p>
    </section>
  )
}
