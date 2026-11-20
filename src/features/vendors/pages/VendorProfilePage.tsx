import { useParams } from 'react-router'

// Placeholder — Member 2 (M2-4)
export default function VendorProfilePage() {
  const { id } = useParams()

  return (
    <section className="p-8">
      <h1 className="text-2xl font-semibold text-primary">Vendor Profile</h1>
      <p className="mt-2 text-secondary">Coming soon</p>
      <p className="mt-2 text-tertiary">
        Vendor ID: <span className="font-medium text-accent">{id}</span>
      </p>
    </section>
  )
}
