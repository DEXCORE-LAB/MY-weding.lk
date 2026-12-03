import { Star } from 'lucide-react'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'
import { cn } from '../../../utils/cn'
import { useVendorReviews } from '../hooks/useVendorReviews'
import type { VendorReview } from '../types/vendor'
import SampleBadge from './SampleBadge'

type ReviewsSectionProps = {
  vendorId: number
}

const cardClasses = 'rounded-card-sm border border-line-subtle bg-surface p-4 sm:p-5'

const dateFormat = new Intl.DateTimeFormat('en-LK', { dateStyle: 'medium' })

function ReviewCard({ review }: { review: VendorReview }) {
  return (
    <article className={cn(cardClasses, 'flex flex-col gap-2')}>
      <h3 className="text-h4 text-fg">{review.title}</h3>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-small text-fg-secondary">
        <span className="flex items-center gap-0.5">
          {Array.from({ length: 5 }, (_, i) => (
            <Star
              key={i}
              aria-hidden="true"
              className={cn(
                'size-3.5',
                i < review.rating ? 'fill-fg-accent text-fg-accent' : 'text-fg-tertiary',
              )}
            />
          ))}
          <span className="sr-only">Rated {review.rating} out of 5</span>
        </span>
        <span className="font-medium text-fg">{review.authorName}</span>
        <time dateTime={review.createdAt}>{dateFormat.format(new Date(review.createdAt))}</time>
      </div>
      <p className="text-body text-fg">{review.body}</p>
    </article>
  )
}

export default function ReviewsSection({ vendorId }: ReviewsSectionProps) {
  const reviews = useVendorReviews(vendorId)

  let content
  if (reviews.isPending) {
    content = (
      <div>
        <Loader label="Loading reviews" className="sr-only" />
        <div className="flex flex-col gap-3" aria-hidden="true">
          {[0, 1].map((i) => (
            <div key={i} className={cn(cardClasses, 'flex flex-col gap-2')}>
              <Skeleton className="h-4 w-1/2 rounded-pill" />
              <Skeleton className="h-3 w-1/3 rounded-pill" />
              <Skeleton className="h-3 w-full rounded-pill" />
            </div>
          ))}
        </div>
      </div>
    )
  } else if (reviews.isError) {
    content = (
      <ErrorState
        title="Couldn't load reviews"
        titleAs="h3"
        error={reviews.error}
        onRetry={reviews.refetch}
        isRetrying={reviews.isFetching}
      />
    )
  } else if (reviews.data.content.length === 0) {
    content = <p className="text-body text-fg-secondary">No reviews yet.</p>
  } else {
    content = (
      <ul className="flex flex-col gap-3">
        {reviews.data.content.map((review) => (
          <li key={review.id}>
            <ReviewCard review={review} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <section aria-labelledby="vendor-reviews-heading" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 id="vendor-reviews-heading" className="text-h3 text-fg">
          Reviews
        </h2>
        <SampleBadge />
      </div>
      <p className="text-body text-fg-secondary">
        Sample reviews: these are made up to show the layout. Real reviews from couples will
        come from the forum.
      </p>
      {content}
    </section>
  )
}
