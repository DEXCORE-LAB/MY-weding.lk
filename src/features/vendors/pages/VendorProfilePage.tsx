import { useParams } from 'react-router'

// Placeholder — Member 2 (M2-4)
export default function VendorProfilePage() {
  const { id } = useParams()

  return (
    <section className="p-8">
      <h1 className="text-h2 font-semibold text-fg">Vendor Profile</h1>
      <p className="mt-2 text-fg-secondary">Coming soon</p>
      <p className="mt-2 text-fg-tertiary">
        Vendor ID: <span className="font-medium text-fg-accent">{id}</span>
      </p>
    </section>
  )
}
