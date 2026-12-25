import { ArrowLeft, ImageOff } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import { districtLabel } from '../../../constants/districts'
import { useAreaRoutes } from '../../../hooks/useAreaRoutes'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import BookedVendors from '../components/BookedVendors'
import PhotoGrid from '../components/PhotoGrid'
import StyleChip from '../components/StyleChip'
import { useGalleryPost } from '../hooks/useGalleryPost'
import type { GalleryPostDetail } from '../types/gallery'
import { formatWeddingDate } from '../utils/formatWeddingDate'
import { getGallerySearch } from '../utils/galleryLinkState'
import { parsePostId } from '../utils/parsePostId'

const cardClasses =
  'rounded-card border border-line-subtle bg-surface p-5 shadow-card sm:p-6 dark:shadow-none'

function GalleryPost({ post }: { post: GalleryPostDetail }) {
  const { brideName, groomName, weddingDate, district, style, story, photoUrls, vendors = [] } = post

  return (
    <article className="flex flex-col gap-6">
      <title>{`${brideName} & ${groomName} – Start My Wedding`}</title>

      <header className="flex flex-col gap-2">
        <h1 className="text-h2 wrap-break-word text-fg sm:text-h1">
          {brideName} &amp; {groomName}
        </h1>
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-body-lg text-fg-secondary">
            {districtLabel(district)} ·{' '}
            <time dateTime={weddingDate}>{formatWeddingDate(weddingDate)}</time>
          </p>
          <StyleChip style={style} />
        </div>
      </header>

      {/* Mobile: story, photos, vendors. Desktop: photos left, story and vendors right */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:items-start">
        <section aria-labelledby="gallery-story-heading" className={`${cardClasses} lg:col-start-2`}>
          <h2 id="gallery-story-heading" className="mb-3 text-h3 text-fg">
            Their story
          </h2>
          <p className="text-body-lg wrap-break-word whitespace-pre-line text-fg">{story}</p>
        </section>

        <section
          aria-label="Photos"
          className="lg:col-start-1 lg:row-span-2 lg:row-start-1"
        >
          <PhotoGrid photoUrls={photoUrls} brideName={brideName} groomName={groomName} />
        </section>

        {/* Hidden until posts have vendors (Sprint 4) */}
        {vendors.length > 0 && (
          <section
            aria-labelledby="gallery-vendors-heading"
            className={`${cardClasses} lg:col-start-2`}
          >
            <h2 id="gallery-vendors-heading" className="mb-3 text-h3 text-fg">
              Vendors they booked
            </h2>
            <BookedVendors vendors={vendors} />
          </section>
        )}
      </div>
    </article>
  )
}

// Shown at /gallery/:postId and /couple/gallery/:postId
export default function GalleryPostPage() {
  const postId = parsePostId(useParams().postId)
  const links = useAreaRoutes()
  const post = useGalleryPost(postId)
  // Same list page when we came from a card, else the first page
  const backTo = { pathname: links.gallery, search: getGallerySearch(useLocation().state) }

  // These states have no visible h1 (EmptyState/ErrorState only allow h2/h3)
  const hiddenTitle = (
    <>
      <title>Wedding story – Start My Wedding</title>
      <h1 className="sr-only">Wedding story</h1>
    </>
  )

  let content
  // A bad id never reaches the API; a 404 means unknown or not approved
  if (postId === undefined || getErrorStatus(post.error) === 404) {
    content = (
      <>
        {hiddenTitle}
        <EmptyState
          icon={ImageOff}
          title="Post not found"
          description="This wedding story doesn't exist or isn't available right now."
          actionSlot={<ButtonLink to={links.gallery}>Browse the gallery</ButtonLink>}
        />
      </>
    )
  } else if (post.isPending) {
    content = (
      <>
        {hiddenTitle}
        <Loader centered size="lg" label="Loading wedding story…" showLabel />
      </>
    )
  } else if (post.isError) {
    content = (
      <>
        {hiddenTitle}
        <ErrorState
          title="Couldn't load this wedding story"
          error={post.error}
          onRetry={post.refetch}
          isRetrying={post.isFetching}
        />
      </>
    )
  } else {
    content = <GalleryPost post={post.data} />
  }

  return (
    <PageContainer className="flex flex-col gap-6 py-8 sm:py-10">
      <Link
        to={backTo}
        className="inline-flex items-center gap-1.5 self-start text-body font-medium text-fg-brand underline-offset-4 hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to gallery
      </Link>
      {content}
    </PageContainer>
  )
}
