import { useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { ArrowLeft, MessageSquare, MessageSquareOff } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Pagination from '../../../components/ui/Pagination'
import { ROUTES } from '../../../constants/routes'
import { notify } from '../../../lib/notify'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import AdminForumActions from '../components/AdminForumActions'
import AdminForumComment from '../components/AdminForumComment'
import AdminForumHiddenInfo from '../components/AdminForumHiddenInfo'
import ForumAuthor from '../components/ForumAuthor'
import ForumCategoryChip from '../components/ForumCategoryChip'
import ForumPostStats from '../components/ForumPostStats'
import { ForumCommentSkeleton, ForumThreadSkeleton } from '../components/ForumThreadSkeleton'
import { useAdminForumActions } from '../hooks/useAdminForumActions'
import { useAdminForumComments } from '../hooks/useAdminForumComments'
import { useAdminForumPost } from '../hooks/useAdminForumPost'
import { parsePage } from '../hooks/useForumFilters'
import type { AdminForumPostDetail } from '../types/forum'
import { pageParams, readListSearch } from '../utils/threadUrl'

const COMMENTS_PAGE_SIZE = 20
const COMMENT_SKELETON_COUNT = 3

// /admin/forum/:postId (SMW-140): the full post and its replies, hidden or not
export default function AdminForumPostPage() {
  const { postId = '' } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const post = useAdminForumPost(postId)
  const { forgetPost } = useAdminForumActions(postId)
  // Back to the same tab, filters and page
  const backTo = ROUTES.ADMIN_FORUM + readListSearch(location.state)

  // replace: the browser's Back shouldn't land on a removed post
  const leave = () => void navigate(backTo, { replace: true })
  const onRemoved = () => {
    notify.success('Post removed')
    leave()
  }
  const onPostGone = () => {
    forgetPost()
    notify.info('This post was already deleted')
    leave()
  }

  let content
  if (getErrorStatus(post.error) === 404) {
    content = (
      <EmptyState
        icon={MessageSquareOff}
        title="Post not found"
        description="It was deleted, or the link is wrong."
        actionSlot={<ButtonLink to={backTo}>Back to all posts</ButtonLink>}
      />
    )
  } else if (post.isPending) {
    content = (
      <div>
        <Loader label="Loading post" className="sr-only" />
        <ForumThreadSkeleton />
      </div>
    )
  } else if (!post.data) {
    content = (
      <ErrorState
        title="Couldn't load this post"
        error={post.error}
        onRetry={post.refetch}
        isRetrying={post.isFetching}
      />
    )
  } else {
    content = <PostContent post={post.data} onRemoved={onRemoved} onPostGone={onPostGone} />
  }

  return (
    <PageContainer className="flex flex-col gap-6 py-10">
      <title>Forum moderation – Start My Wedding</title>
      <Link
        to={backTo}
        className="inline-flex items-center gap-1.5 self-start rounded-input text-body font-medium text-fg-brand hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
      >
        <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
        Back to all posts
      </Link>
      {/* The post title is the h1 once it loads */}
      {(!post.data || getErrorStatus(post.error) === 404) && (
        <h1 className="sr-only">Forum post</h1>
      )}
      {content}
    </PageContainer>
  )
}

type PostContentProps = {
  post: AdminForumPostDetail
  onRemoved: () => void
  onPostGone: () => void
}

function PostContent({ post, onRemoved, onPostGone }: PostContentProps) {
  const { id, title, body, category, authorName, authorRole, createdAt, hidden } = post
  return (
    <>
      <article className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <ForumAuthor name={authorName} role={authorRole} createdAt={createdAt} />
          <ForumCategoryChip category={category} />
        </div>
        {hidden && <AdminForumHiddenInfo hidden={hidden} />}
        <h1 className="text-h2 wrap-break-word text-fg">{title}</h1>
        {/* Plain text only: React escapes it, pre-line keeps the line breaks */}
        <p className="whitespace-pre-line wrap-break-word text-body text-fg">{body}</p>
        <ForumPostStats voteScore={post.voteScore} replyCount={post.replyCount} className="pt-1" />
        <AdminForumActions post={post} onRemoved={onRemoved} onPostGone={onPostGone} />
      </article>
      <Replies postId={id} />
    </>
  )
}

// ?page is the replies page
function Replies({ postId }: { postId: string }) {
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const page = parsePage(searchParams)
  const comments = useAdminForumComments(postId, { page, size: COMMENTS_PAGE_SIZE })
  const { data, isPlaceholderData } = comments
  const headingRef = useRef<HTMLHeadingElement>(null)
  // Kept when paging, or the back link would lose the list's filters
  const routerState: unknown = location.state

  // A page past the end (e.g. its last reply was removed): go to the last page instead
  const lastPage = Math.max((data?.totalPages ?? 1) - 1, 0)
  const isPastEnd = data !== undefined && !isPlaceholderData && page > lastPage
  useEffect(() => {
    if (!isPastEnd) return
    setSearchParams(pageParams(lastPage), {
      replace: true,
      preventScrollReset: true,
      state: routerState,
    })
  }, [isPastEnd, lastPage, setSearchParams, routerState])

  const changePage = (nextPage: number) => {
    setSearchParams(pageParams(nextPage), { preventScrollReset: true, state: routerState })
    // Bring keyboard and screen reader users to the new replies
    headingRef.current?.focus({ preventScroll: true })
    headingRef.current?.scrollIntoView({ block: 'start' })
  }

  let replies
  if (comments.isPending || isPastEnd) {
    replies = (
      <div>
        <Loader label="Loading replies" className="sr-only" />
        <ul className="flex flex-col gap-4" aria-hidden="true">
          {Array.from({ length: COMMENT_SKELETON_COUNT }, (_, i) => (
            <li key={i}>
              <ForumCommentSkeleton />
            </li>
          ))}
        </ul>
      </div>
    )
  } else if (comments.isError || !data) {
    replies = (
      <ErrorState
        title="Couldn't load replies"
        titleAs="h3"
        error={comments.error}
        onRetry={comments.refetch}
        isRetrying={comments.isFetching}
      />
    )
  } else if (data.content.length === 0) {
    replies = (
      <EmptyState
        icon={MessageSquare}
        title="No replies yet"
        description="Replies will show up here."
        titleAs="h3"
      />
    )
  } else {
    replies = (
      <>
        <ul className="flex flex-col gap-4" aria-busy={isPlaceholderData}>
          {data.content.map((comment) => (
            <li key={comment.id}>
              <AdminForumComment
                postId={postId}
                comment={comment}
                onRemoved={() => headingRef.current?.focus({ preventScroll: true })}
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
    <section aria-labelledby="admin-replies-heading" className="flex flex-col gap-4">
      <div className="flex min-h-9 items-center justify-between gap-3">
        <h2
          id="admin-replies-heading"
          ref={headingRef}
          tabIndex={-1}
          className="scroll-mt-20 text-h3 text-fg outline-none"
        >
          Replies
        </h2>
        {isPlaceholderData && <Loader size="sm" label="Updating replies" showLabel />}
      </div>
      {replies}
    </section>
  )
}
