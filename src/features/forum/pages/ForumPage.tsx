import { useEffect, useRef } from 'react'
import { MessagesSquare, SearchX, Sparkles } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Pagination from '../../../components/ui/Pagination'
import PromoBanner from '../../../components/ui/PromoBanner'
import { useAreaRoutes } from '../../../hooks/useAreaRoutes'
import ForumCategoryFilter from '../components/ForumCategoryFilter'
import ForumPostCard from '../components/ForumPostCard'
import ForumPostCardSkeleton from '../components/ForumPostCardSkeleton'
import ForumSearch from '../components/ForumSearch'
import StartDiscussionButton from '../components/StartDiscussionButton'
import { useForumFilters } from '../hooks/useForumFilters'
import { useForumPosts } from '../hooks/useForumPosts'

const PAGE_SIZE = 10
const SKELETON_COUNT = 4

function resultCount(total: number) {
  return `${total.toLocaleString('en-LK')} ${total === 1 ? 'discussion' : 'discussions'} found`
}

// Shown at /forum and /couple/forum; links come from useAreaRoutes
export default function ForumPage() {
  const links = useAreaRoutes()
  const { filters, searchDraft, page, setSearch, submitSearch, setCategory, setPage, reset } =
    useForumFilters()
  const posts = useForumPosts({ ...filters, page, size: PAGE_SIZE })
  const { data, isPlaceholderData } = posts
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null)

  // A page past the end (old link, fewer results now): go to the last page instead
  const isPastEnd = data !== undefined && data.totalPages > 0 && page >= data.totalPages
  useEffect(() => {
    if (isPastEnd && !isPlaceholderData) setPage(data.totalPages - 1, { replace: true })
  }, [isPastEnd, isPlaceholderData, data, setPage])

  const changePage = (nextPage: number) => {
    setPage(nextPage)
    // Bring keyboard and screen reader users to the new results too
    resultsHeadingRef.current?.focus({ preventScroll: true })
    resultsHeadingRef.current?.scrollIntoView({ block: 'start' })
  }

  const hasFilters = filters.category !== undefined || filters.q !== undefined

  // Old results were empty: show the skeleton, not a flash of "no discussions"
  const isLoadingFromEmpty = isPlaceholderData && data?.content.length === 0

  let results
  if (posts.isPending || isPastEnd || isLoadingFromEmpty) {
    results = (
      <div>
        <Loader label="Loading discussions" className="sr-only" />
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
        title="Couldn't load discussions"
        titleAs="h3"
        error={posts.error}
        onRetry={posts.refetch}
        isRetrying={posts.isFetching}
      />
    )
  } else if (data.content.length === 0) {
    results = hasFilters ? (
      <EmptyState
        icon={SearchX}
        title="No discussions found"
        description="Try another category or search term."
        titleAs="h3"
        action={{ label: 'Clear filters', onClick: reset }}
      />
    ) : (
      <EmptyState
        icon={MessagesSquare}
        title="No discussions yet"
        description="New discussions will show up here."
        titleAs="h3"
      />
    )
  } else {
    results = (
      <>
        <ul className="flex flex-col gap-4" aria-busy={isPlaceholderData}>
          {data.content.map((post) => (
            <li key={post.id}>
              <ForumPostCard post={post} />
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
    <PageContainer className="flex flex-col gap-8 py-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-h2 text-fg sm:text-h1">Community forum</h1>
          <p className="max-w-2xl text-body-lg text-fg-secondary">
            Ask questions, share tips and read honest vendor reviews from couples across Sri Lanka.
          </p>
        </div>
        <div className="shrink-0">
          <StartDiscussionButton />
        </div>
      </header>

      <PromoBanner
        eyebrow="Wedding gallery"
        title="Real weddings, real feedback"
        description="Photos shared by couples who planned on Start My Wedding."
        action={{ label: 'Share your wedding', to: links.gallery, icon: Sparkles }}
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
        <ForumCategoryFilter value={filters.category} onChange={setCategory} />
        <ForumSearch
          value={searchDraft}
          onChange={setSearch}
          onSubmit={submitSearch}
          className="w-full lg:max-w-xs"
        />
      </div>

      <section aria-labelledby="forum-results-heading">
        <div className="mb-4 flex min-h-9 items-center justify-between gap-3">
          {/* Polite live region so the new count is read out after filtering */}
          <div aria-live="polite" aria-atomic="true">
            <h2
              id="forum-results-heading"
              ref={resultsHeadingRef}
              tabIndex={-1}
              className="scroll-mt-20 text-h4 text-fg outline-none"
            >
              {data && !isPastEnd && !isLoadingFromEmpty
                ? resultCount(data.totalElements)
                : 'Discussions'}
            </h2>
          </div>
          {isPlaceholderData && <Loader size="sm" label="Updating results" showLabel />}
        </div>

        {results}
      </section>
    </PageContainer>
  )
}
