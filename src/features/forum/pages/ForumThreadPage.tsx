import { useParams } from 'react-router'

// Placeholder — Member 5 (M5-4)
export default function ForumThreadPage() {
  const { id } = useParams()

  return (
    <section className="p-8">
      <h1 className="text-2xl font-semibold text-primary">Forum Thread</h1>
      <p className="mt-2 text-secondary">Coming soon</p>
      <p className="mt-2 text-tertiary">
        Thread ID: <span className="font-medium text-accent">{id}</span>
      </p>
    </section>
  )
}
