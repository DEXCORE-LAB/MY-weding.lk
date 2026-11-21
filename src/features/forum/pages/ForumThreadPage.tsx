import { useParams } from 'react-router'

// Placeholder — Member 5 (M5-4)
export default function ForumThreadPage() {
  const { id } = useParams()

  return (
    <section className="p-8">
      <h1 className="text-h2 font-semibold text-fg">Forum Thread</h1>
      <p className="mt-2 text-fg-secondary">Coming soon</p>
      <p className="mt-2 text-fg-tertiary">
        Thread ID: <span className="font-medium text-fg-accent">{id}</span>
      </p>
    </section>
  )
}
