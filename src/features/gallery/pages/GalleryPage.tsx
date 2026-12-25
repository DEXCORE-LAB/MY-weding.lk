import { useEffect, useRef } from 'react'
import { Camera, Images } from 'lucide-react'
import { useSearchParams } from 'react-router'
import PageContainer from '../../../components/layout/PageContainer'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Pagination from '../../../components/ui/Pagination'
import PromoBanner from '../../../components/ui/PromoBanner'
import { ROUTES } from '../../../constants/routes'
import { useAreaRoutes } from '../../../hooks/useAreaRoutes'
import { useAuth } from '../../../hooks/useAuth'
import GalleryCard from '../components/GalleryCard'
import OwnPostCard from '../components/OwnPostCard'
import { useCouplePost } from '../hooks/useCouplePost'
import { useGalleryPosts } from '../hooks/useGalleryPosts'

const PAGE_SIZE = 9

// ?page= is 1-based, the API is 0-based; bad values mean page 1
function parsePage(raw: string | null) {
  const page = raw !== null && /^\d+$/.test(raw) ? Number(raw) : 1
  return page >= 1 ? page - 1 : 0
}

// Shown at /gallery and /couple/gallery; GalleryCard picks the right link itself.
// Couples can share from both; their own post is pinned on /couple/gallery only
export default function GalleryPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = parsePage(searchParams.get('page'))
  const posts = useGalleryPosts(page, PAGE_SIZE)
  const { inCouple } = useAreaRoutes()
  const isCouple = useAuth().user?.role === 'COUPLE'
  // If this fails the gallery still works: no pinned post, and the share page shows the error
  const { data: ownPost } = useCouplePost({ enabled: inCouple && isCouple })
  const { data, isPlaceholderData } = posts
  const resultsRef = useRef<HTMLElement>(null)

  // A page past the end (old link, fewer posts now): go to the last page instead
  const lastPage = data && !isPlaceholderData ? data.totalPages : 0
  const isPastEnd = lastPage > 0 && page >= lastPage
  useEffect(() => {
    if (isPastEnd) {
      setSearchParams(lastPage > 1 ? { page: String(lastPage) } : {}, {
        replace: true,
        preventScrollReset: true,
      })
    }
  }, [isPastEnd, lastPage, setSearchParams])

  const changePage = (nextPage: number) => {
    setSearchParams(nextPage > 0 ? { page: String(nextPage + 1) } : {}, {
      preventScrollReset: true,
    })
    // Bring keyboard and screen reader users to the new posts too
    resultsRef.current?.focus({ preventScroll: true })
    resultsRef.current?.scrollIntoView({ block: 'start' })
  }

  let content
  if (posts.isPending || isPastEnd) {
    content = <Loader centered size="lg" label="Loading wedding stories…" showLabel />
  } else if (posts.isError || !data) {
    content = (
      <ErrorState
        title="Couldn't load the gallery"
        error={posts.error}
        onRetry={posts.refetch}
        isRetrying={posts.isFetching}
      />
    )
  } else if (data.content.length === 0) {
    content = (
      <EmptyState
        icon={Images}
        title="No weddings shared yet"
        description="Weddings shared by couples will show up here."
      />
    )
  } else {
    content = (
      <>
        {isPlaceholderData && (
          <Loader size="sm" label="Loading page…" showLabel className="mb-4" />
        )}
        <ul
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          aria-busy={isPlaceholderData}
        >
          {data.content.map((post) => (
            <li key={post.id} className="min-w-0">
              <GalleryCard post={post} />
            </li>
          ))}
        </ul>
        <Pagination
          page={page}
          totalPages={data.totalPages}
          onPageChange={changePage}
          className="mt-8"
        />
      </>
    )
  }

  return (
    <PageContainer className="flex flex-col gap-8 py-8 sm:py-10">
      <title>Wedding gallery – Start My Wedding</title>

      <PromoBanner
        titleAs="h1"
        eyebrow="Wedding gallery"
        title="Real weddings, real stories"
        description="Photos and stories shared by couples who planned on Start My Wedding. Open one to read about their day."
        action={
          isCouple
            ? { label: 'Share your wedding', to: ROUTES.COUPLE_GALLERY_SHARE, icon: Camera }
            : undefined
        }
      />

      {ownPost && <OwnPostCard post={ownPost} />}

      <section
        ref={resultsRef}
        tabIndex={-1}
        aria-label="Wedding stories"
        className="scroll-mt-20 outline-none"
      >
        {content}
      </section>
    </PageContainer>
  )
}
