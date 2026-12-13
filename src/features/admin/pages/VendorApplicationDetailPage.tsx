import { useParams } from 'react-router'

// Placeholder — Member 1 (SMW-105, step 4)
export default function VendorApplicationDetailPage() {
  const { id } = useParams()
  return (
    <section className="p-8">
      <h1 className="text-h2 font-semibold text-fg">Vendor application {id}</h1>
      <p className="mt-2 text-fg-secondary">Coming soon</p>
    </section>
  )
}
