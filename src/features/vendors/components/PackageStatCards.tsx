import StatCard from '../../../components/ui/StatCard'
import { formatPrice } from '../../../utils/formatPrice'
import type { PackageStats } from '../utils/packageStats'

// Real counts from the vendor's own list; private packages are in none of them
export default function PackageStatCards({ stats }: { stats: PackageStats }) {
  const { active, draft, averageActivePrice } = stats

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <StatCard label="Active packages" value={active} className="border border-line-subtle" />
      <StatCard label="Draft packages" value={draft} className="border border-line-subtle" />
      <StatCard
        label="Average price of active packages"
        value={averageActivePrice === null ? '–' : formatPrice(averageActivePrice)}
        className="border border-line-subtle"
      />
    </div>
  )
}
