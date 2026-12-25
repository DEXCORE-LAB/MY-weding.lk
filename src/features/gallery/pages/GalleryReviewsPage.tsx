import { useEffect, useRef } from 'react'
import { Inbox } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Pagination from '../../../components/ui/Pagination'
import GalleryReviewList from '../components/GalleryReviewList'
import ReviewStatusTabs from '../components/ReviewStatusTabs'
import { REVIEWS_PAGE_SIZE } from '../constants/galleryLimits'
import { useGallerySubmissions, useWaitingCount } from '../hooks/useGallerySubmissions'
import { useReviewListParams } from '../hooks/useReviewListParams'
import type { GalleryVersionStatus } from '../types/coupleGallery'

const HEADINGS: Record<GalleryVersionStatus, string> = {
  PENDING: 'Waiting for review',
  APPROVED: 'Approved posts',
  REJECTED: 'Rejected posts',
}

const EMPTY: Record<GalleryVersionStatus, { title: string; description: string }> = {
  PENDING: {
    title: 'Nothing is waiting',
    description: 'New posts and edits from couples will show up here.',
  },
  APPROVED: {
    title: 'No approved posts yet',
    description: 'Posts you approve will show up here.',
  },
  REJECTED: {
    title: 'No rejected posts',
    description: 'Posts you reject stay here until the couple edits or deletes them.',
  },
}

// /admin/gallery (SMW-137): every new post and edit, newest first
export default function GalleryReviewsPage() {
  const { status, page, setPage } = useReviewListParams()
  const submissions = useGallerySubmissions({ status, page, size: REVIEWS_PAGE_SIZE })
  const { data, isPlaceholderData } = submissions
  const waitingCount = useWaitingCount()
  const headingRef = useRef<HTMLHeadingElement>(null)

  // A page past the end (old link, posts reviewed since): go to the last page
  const isPastEnd = data !== undefined && data.totalPages > 0 && page >= data.totalPages
  useEffect(() => {
    if (isPastEnd && !isPlaceholderData) setPage(data.totalPages - 1, { replace: true })
  }, [isPastEnd, isPlaceholderData, data, setPage])

  const changePage = (nextPage: number) => {
    setPage(nextPage)
    // Bring keyboard and screen reader users to the new rows too
    headingRef.current?.focus({ preventScroll: true })
    headingRef.current?.scrollIntoView({ block: 'start' })
  }

  let results
  if (submissions.isError) {
    results = (
      <ErrorState
        title="Couldn't load the posts"
        titleAs="h3"
        error={submissions.error}
        onRetry={submissions.refetch}
        isRetrying={submissions.isFetching}
      />
    )
  } else if (!data || isPastEnd) {
    results = <Loader centered label="Loading posts…" showLabel />
  } else if (data.content.length === 0) {
    results = <EmptyState icon={Inbox} titleAs="h3" {...EMPTY[status]} />
  } else {
    results = (
      <>
        <GalleryReviewList submissions={data.content} busy={isPlaceholderData} />
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          onPageChange={changePage}
          className="border-t border-line-subtle p-5"
        />
      </>
    )
  }

  return (
    <PageContainer className="flex flex-col gap-6 py-10">
      <title>Gallery reviews – Start My Wedding</title>
      <header className="flex flex-col gap-1">
        <h1 className="text-h1 text-fg">Gallery reviews</h1>
        <p className="text-body-lg text-fg-secondary">
          A post or an edit becomes public only after you approve it.
        </p>
      </header>

      <section
        aria-labelledby="reviews-heading"
        className="overflow-hidden rounded-card-sm border border-line-subtle bg-surface"
      >
        <div className="flex flex-col gap-4 p-5">
          <h2
            id="reviews-heading"
            ref={headingRef}
            tabIndex={-1}
            className="scroll-mt-20 text-h3 text-fg outline-none md:scroll-mt-4"
          >
            {HEADINGS[status]}
          </h2>
          <ReviewStatusTabs current={status} waitingCount={waitingCount} />
        </div>
        {results}
      </section>
    </PageContainer>
  )
}
