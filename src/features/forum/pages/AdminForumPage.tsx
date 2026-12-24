import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router'
import { MessagesSquare, SearchX } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Pagination from '../../../components/ui/Pagination'
import { ROUTES } from '../../../constants/routes'
import AdminForumHiddenInfo from '../components/AdminForumHiddenInfo'
import AdminForumTabs from '../components/AdminForumTabs'
import ForumCategoryFilter from '../components/ForumCategoryFilter'
import ForumPostCard from '../components/ForumPostCard'
import ForumPostCardSkeleton from '../components/ForumPostCardSkeleton'
import ForumSearch from '../components/ForumSearch'
import { parseVisibility, VISIBILITY_PARAM } from '../constants/adminForumTabs'
import { useAdminForumPosts } from '../hooks/useAdminForumPosts'
import { useForumFilters } from '../hooks/useForumFilters'

const PAGE_SIZE = 20
const SKELETON_COUNT = 4

const EMPTY = {
  ALL: { title: 'No posts yet', description: 'New forum posts will show up here.' },
  VISIBLE: { title: 'No visible posts', description: 'Posts that everyone can see show up here.' },
  HIDDEN: { title: 'No hidden posts', description: 'Posts you hide will show up here.' },
} as const

function postCount(total: number) {
  return `${total.toLocaleString('en-LK')} ${total === 1 ? 'post' : 'posts'}`
}

// /admin/forum (SMW-140): every post, newest first; the actions are on the post page
export default function AdminForumPage() {
  const [searchParams] = useSearchParams()
  const visibility = parseVisibility(searchParams)
  const { filters, searchDraft, page, setSearch, submitSearch, setCategory, setPage, reset } =
    useForumFilters(VISIBILITY_PARAM)
  const posts = useAdminForumPosts({ ...filters, visibility, page, size: PAGE_SIZE })
  const { data, isPlaceholderData } = posts
  const headingRef = useRef<HTMLHeadingElement>(null)

  // A page past the end (e.g. its last post was just hidden): go to the last page instead
  const lastPage = Math.max((data?.totalPages ?? 1) - 1, 0)
  const isPastEnd = data !== undefined && !isPlaceholderData && page > lastPage
  useEffect(() => {
    if (isPastEnd) setPage(lastPage, { replace: true })
  }, [isPastEnd, lastPage, setPage])

  const changePage = (nextPage: number) => {
    setPage(nextPage)
    // Bring keyboard and screen reader users to the new results too
    headingRef.current?.focus({ preventScroll: true })
    headingRef.current?.scrollIntoView({ block: 'start' })
  }

  const hasFilters = filters.category !== undefined || filters.q !== undefined
  // The old tab was empty: don't show its message under the new tab
  const isLoadingFromEmpty = isPlaceholderData && data?.content.length === 0

  let results
  if (posts.isPending || isPastEnd || isLoadingFromEmpty) {
    results = (
      <div>
        <Loader label="Loading posts" className="sr-only" />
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
        title="Couldn't load the posts"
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
        title="No posts found"
        description="Try another category or search term."
        titleAs="h3"
        action={{ label: 'Clear filters', onClick: reset }}
      />
    ) : (
      <EmptyState icon={MessagesSquare} titleAs="h3" {...EMPTY[visibility ?? 'ALL']} />
    )
  } else {
    results = (
      <>
        <ul className="flex flex-col gap-4" aria-busy={isPlaceholderData}>
          {data.content.map((post) => (
            <li key={post.id}>
              <ForumPostCard
                post={post}
                to={ROUTES.adminForumPost(post.id)}
                notice={post.hidden && <AdminForumHiddenInfo hidden={post.hidden} />}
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
      <title>Forum moderation – Start My Wedding</title>
      <div className="flex flex-col gap-1">
        <h1 className="text-h1 text-fg">Forum moderation</h1>
        <p className="text-body text-fg-secondary">
          Open a post to read it, hide it or remove it.
        </p>
      </div>

      <AdminForumTabs current={visibility} params={searchParams} />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
        <ForumCategoryFilter value={filters.category} onChange={setCategory} />
        <ForumSearch
          value={searchDraft}
          onChange={setSearch}
          onSubmit={submitSearch}
          className="w-full lg:max-w-xs"
        />
      </div>

      <section aria-labelledby="admin-forum-heading">
        <div className="mb-4 flex min-h-9 flex-wrap items-center justify-between gap-3">
          <div aria-live="polite" aria-atomic="true">
            <h2
              id="admin-forum-heading"
              ref={headingRef}
              tabIndex={-1}
              className="scroll-mt-20 text-h4 text-fg outline-none"
            >
              {data && !isPastEnd && !isLoadingFromEmpty ? postCount(data.totalElements) : 'Posts'}
            </h2>
          </div>
          {isPlaceholderData && <Loader size="sm" label="Updating posts" showLabel />}
        </div>
        {results}
      </section>
    </PageContainer>
  )
}
