import { useParams } from 'react-router'

// Placeholder — Member 4 (M4-7)
export default function RsvpPage() {
  const { token } = useParams()

  return (
    <section className="p-8">
      <h1 className="text-h2 font-semibold text-fg">RSVP</h1>
      <p className="mt-2 text-fg-secondary">Coming soon</p>
      <p className="mt-2 text-fg-tertiary">
        Invitation token: <span className="font-medium text-fg-accent">{token}</span>
      </p>
    </section>
  )
}
