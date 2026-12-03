import { Image } from 'lucide-react'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'
import { useVendorPortfolio } from '../hooks/useVendorPortfolio'
import SampleBadge from './SampleBadge'

type PortfolioSectionProps = {
  vendorId: number
}

const gridClasses = 'grid grid-cols-2 gap-3 sm:grid-cols-3'
const tileClasses = 'aspect-square w-full overflow-hidden rounded-card-sm'

export default function PortfolioSection({ vendorId }: PortfolioSectionProps) {
  const portfolio = useVendorPortfolio(vendorId)

  let content
  if (portfolio.isPending) {
    content = (
      <div>
        <Loader label="Loading portfolio" className="sr-only" />
        <div className={gridClasses} aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className={tileClasses} />
          ))}
        </div>
      </div>
    )
  } else if (portfolio.isError) {
    content = (
      <ErrorState
        title="Couldn't load the portfolio"
        titleAs="h3"
        error={portfolio.error}
        onRetry={portfolio.refetch}
        isRetrying={portfolio.isFetching}
      />
    )
  } else if (portfolio.data.length === 0) {
    content = <p className="text-body text-fg-secondary">No photos yet.</p>
  } else {
    content = (
      <ul className={gridClasses}>
        {portfolio.data.map((item) => (
          <li key={item.id} className="flex flex-col gap-1.5">
            {item.imageUrl ? (
              <img
                src={item.imageUrl}
                alt={item.title}
                loading="lazy"
                className={`${tileClasses} object-cover`}
              />
            ) : (
              <div
                className={`${tileClasses} flex items-center justify-center border border-line-subtle bg-subtle`}
              >
                <Image className="size-6 text-fg-tertiary" aria-hidden="true" />
              </div>
            )}
            <p className="text-small text-fg-secondary">{item.title}</p>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <section aria-labelledby="vendor-portfolio-heading" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 id="vendor-portfolio-heading" className="text-h3 text-fg">
          Portfolio
        </h2>
        <SampleBadge />
      </div>
      <p className="text-body text-fg-secondary">
        Vendor photos are coming soon. These placeholder tiles show where they'll appear.
      </p>
      {content}
    </section>
  )
}
