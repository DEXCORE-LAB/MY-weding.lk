import { useParams } from 'react-router'

// Placeholder — Member 4 (M4-7)
export default function RsvpPage() {
  const { token } = useParams()

  return (
    <section className="p-8">
      <h1 className="text-2xl font-semibold text-primary">RSVP</h1>
      <p className="mt-2 text-secondary">Coming soon</p>
      <p className="mt-2 text-tertiary">
        Invitation token: <span className="font-medium text-accent">{token}</span>
      </p>
    </section>
  )
}
