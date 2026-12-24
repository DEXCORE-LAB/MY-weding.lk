import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ArrowLeft, MessagesSquare } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Pagination from '../../../components/ui/Pagination'
import PromoBanner from '../../../components/ui/PromoBanner'
import { useAreaRoutes } from '../../../hooks/useAreaRoutes'
import ForumHiddenBadge from '../components/ForumHiddenBadge'
import ForumPostCard from '../components/ForumPostCard'
import ForumPostCardSkeleton from '../components/ForumPostCardSkeleton'
import StartDiscussionButton from '../components/StartDiscussionButton'
import { parsePage } from '../hooks/useForumFilters'
import { useMyForumPosts } from '../hooks/useMyForumPosts'

const PAGE_SIZE = 10
const SKELETON_COUNT = 3

function postCount(total: number) {
  return `${total.toLocaleString('en-LK')} ${total === 1 ? 'post' : 'posts'}`
}

// 0-based page -> URL; page 1 is left out
function pageParams(page: number): Record<string, string> {
  return page > 0 ? { page: String(page + 1) } : {}
}

// Shown at /forum/my-posts and /couple/forum/my-posts; the router sends logged-out users to login
export default function MyForumPostsPage() {
  const links = useAreaRoutes()
  const [searchParams, setSearchParams] = useSearchParams()
  const page = parsePage(searchParams)
  const headingRef = useRef<HTMLHeadingElement>(null)

  const posts = useMyForumPosts({ page, size: PAGE_SIZE })
  const { data, isPlaceholderData } = posts

  // A page past the end (e.g. its last post was deleted): go to the last page instead
  const isPastEnd = data !== undefined && data.totalPages > 0 && page >= data.totalPages
  const lastPage = (data?.totalPages ?? 1) - 1
  useEffect(() => {
    if (!isPastEnd || isPlaceholderData) return
    setSearchParams(pageParams(lastPage), { replace: true, preventScrollReset: true })
  }, [isPastEnd, isPlaceholderData, lastPage, setSearchParams])

  const changePage = (nextPage: number) => {
    setSearchParams(pageParams(nextPage), { preventScrollReset: true })
    // Bring keyboard and screen reader users to the new page too
    headingRef.current?.focus({ preventScroll: true })
    headingRef.current?.scrollIntoView({ block: 'start' })
  }

  let results
  if (posts.isPending || isPastEnd) {
    results = (
      <div>
        <Loader label="Loading your posts" className="sr-only" />
        <ul className="flex flex-col gap-4" aria-hidden="true">
          {Array.from({ length: SKELETON_COUNT }, (_, i) => (
            <li key={i}>
              <ForumPostCardSkeleton />
            </li>
          ))}
        </ul>
      </div>
    )
  } else if (posts.isError || !data) {
    results = (
      <ErrorState
        title="Couldn't load your posts"
        titleAs="h3"
        error={posts.error}
        onRetry={posts.refetch}
        isRetrying={posts.isFetching}
      />
    )
  } else if (data.content.length === 0) {
    // The Start a discussion button is in the banner above
    results = (
      <EmptyState
        icon={MessagesSquare}
        title="You haven't posted yet"
        description="Start a discussion and it will show up here."
        titleAs="h3"
      />
    )
  } else {
    results = (
      <>
        <ul className="flex flex-col gap-4" aria-busy={isPlaceholderData}>
          {data.content.map((post) => (
            <li key={post.id}>
              <ForumPostCard
                post={post}
                from="myPosts"
                notice={post.hidden && <ForumHiddenBadge />}
              />
            </li>
          ))}
        </ul>
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          onPageChange={changePage}
          className="mt-8"
        />
      </>
    )
  }

  return (
    <PageContainer className="flex flex-col gap-6 py-10">
      <Link
        to={links.forum}
        className="inline-flex items-center gap-1.5 self-start rounded-input text-body font-medium text-fg-brand hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
      >
        <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
        Back to forum
      </Link>

      <PromoBanner
        titleAs="h1"
        eyebrow="Community forum"
        title="My posts"
        description="The discussions you started. Open one to edit or delete it."
        actionSlot={<StartDiscussionButton variant="secondary" />}
      />

      <section aria-labelledby="my-posts-heading">
        <div className="mb-4 flex min-h-9 items-center justify-between gap-3">
          <h2
            id="my-posts-heading"
            ref={headingRef}
            tabIndex={-1}
            className="scroll-mt-20 text-h4 text-fg outline-none"
          >
            {data && !isPastEnd ? postCount(data.totalElements) : 'Your posts'}
          </h2>
          {isPlaceholderData && <Loader size="sm" label="Updating posts" showLabel />}
        </div>

        {results}
      </section>
    </PageContainer>
  )
}
