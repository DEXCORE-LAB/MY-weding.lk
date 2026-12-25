import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'
import { useVendorPortfolio } from '../hooks/useVendorPortfolio'
import PortfolioPhotoTile from './PortfolioPhotoTile'

type PortfolioSectionProps = {
  vendorId: number
}

const gridClasses = 'grid grid-cols-2 gap-3 sm:grid-cols-3'

export default function PortfolioSection({ vendorId }: PortfolioSectionProps) {
  const portfolio = useVendorPortfolio(vendorId)

  let content
  if (portfolio.isPending) {
    content = (
      <div>
        <Loader label="Loading portfolio" className="sr-only" />
        <div className={gridClasses} aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="aspect-square w-full rounded-card-sm" />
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
    content = <p className="text-body text-fg-secondary">{"This vendor hasn't added photos yet."}</p>
  } else {
    // Backend order: oldest first. The caption shows under the photo, so alt stays short
    content = (
      <ul className={gridClasses}>
        {portfolio.data.map((photo, index) => (
          <li key={photo.id} className="min-w-0">
            <PortfolioPhotoTile photo={photo} alt={`Portfolio photo ${index + 1}`} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <section aria-labelledby="vendor-portfolio-heading" className="flex flex-col gap-3">
      <h2 id="vendor-portfolio-heading" className="text-h3 text-fg">
        Portfolio
      </h2>
      {content}
    </section>
  )
}
