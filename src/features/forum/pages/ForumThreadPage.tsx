import { useEffect, useRef } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router'
import { ArrowLeft, MessageSquare, MessageSquareOff } from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorState from '../../../components/ui/ErrorState'
import Loader from '../../../components/ui/Loader'
import Pagination from '../../../components/ui/Pagination'
import { useAreaRoutes } from '../../../hooks/useAreaRoutes'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import ForumAuthor from '../components/ForumAuthor'
import ForumCategoryChip from '../components/ForumCategoryChip'
import ForumCommentItem from '../components/ForumCommentItem'
import ForumHiddenBadge from '../components/ForumHiddenBadge'
import ForumPostActions from '../components/ForumPostActions'
import ForumPostStats from '../components/ForumPostStats'
import ForumReplyBox from '../components/ForumReplyBox'
import ForumVoteButtons from '../components/ForumVoteButtons'
import { ForumCommentSkeleton, ForumThreadSkeleton } from '../components/ForumThreadSkeleton'
import { useForumComments } from '../hooks/useForumComments'
import { parsePage } from '../hooks/useForumFilters'
import { useForumPost } from '../hooks/useForumPost'
import { useLeaveDeletedPost } from '../hooks/useLeaveDeletedPost'
import { pageParams, readListSearch } from '../utils/threadUrl'

const COMMENTS_PAGE_SIZE = 20
const COMMENT_SKELETON_COUNT = 3

const cardClasses = 'flex flex-col gap-4 rounded-card border border-line-subtle bg-surface p-4 sm:p-6'

// Opened from My posts? Direct links and the forum list go back to the forum
function cameFromMyPosts(state: unknown) {
  return typeof state === 'object' && state !== null && 'from' in state && state.from === 'myPosts'
}

// Shown at /forum/:id and /couple/forum/:id; ?page is the replies page (bad values = page 1)
export default function ForumThreadPage() {
  const { id } = useParams()
  const links = useAreaRoutes()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const page = parsePage(searchParams)
  const repliesHeadingRef = useRef<HTMLHeadingElement>(null)

  const post = useForumPost(id)
  const comments = useForumComments(id, { page, size: COMMENTS_PAGE_SIZE })
  const { data: commentPage, isPlaceholderData } = comments

  const fromMyPosts = cameFromMyPosts(location.state)
  const backTo = (fromMyPosts ? links.forumMyPosts : links.forum) + readListSearch(location.state)
  const backLabel = fromMyPosts ? 'Back to my posts' : 'Back to forum'
  // Keep the router state when paging, or the back link would lose the list and its filters
  const routerState: unknown = location.state
  const leaveDeletedPost = useLeaveDeletedPost(id ?? '', backTo)
  const onPostGone = () => leaveDeletedPost('alreadyGone')

  // A replies page past the end: go to the last page instead
  const isPastEnd =
    commentPage !== undefined && commentPage.totalPages > 0 && page >= commentPage.totalPages
  const lastPage = (commentPage?.totalPages ?? 1) - 1
  useEffect(() => {
    if (!isPastEnd || isPlaceholderData) return
    setSearchParams(pageParams(lastPage), {
      replace: true,
      preventScrollReset: true,
      state: routerState,
    })
  }, [isPastEnd, isPlaceholderData, lastPage, setSearchParams, routerState])

  const changePage = (nextPage: number) => {
    setSearchParams(pageParams(nextPage), { preventScrollReset: true, state: routerState })
    // Bring keyboard and screen reader users to the new replies
    repliesHeadingRef.current?.focus({ preventScroll: true })
    repliesHeadingRef.current?.scrollIntoView({ block: 'start' })
  }

  const backLink = (
    <Link
      to={backTo}
      className="inline-flex items-center gap-1.5 self-start rounded-input text-body font-medium text-fg-brand hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
    >
      <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
      {backLabel}
    </Link>
  )

  // Not found, error and loading: no post, so the comments are never shown (no second 404)
  let content
  if (!id || getErrorStatus(post.error) === 404) {
    // Data from before the 404 = it was deleted or hidden while this page was open
    const isGone = post.data !== undefined
    content = (
      <EmptyState
        icon={MessageSquareOff}
        title={isGone ? 'This post is no longer available' : 'Thread not found'}
        description={
          isGone
            ? "You can't see its replies any more either."
            : 'It may have been removed, or the link is wrong.'
        }
        actionSlot={<ButtonLink to={backTo}>{backLabel}</ButtonLink>}
      />
    )
  } else if (post.isPending) {
    content = (
      <div>
        <Loader label="Loading thread" className="sr-only" />
        <ForumThreadSkeleton />
      </div>
    )
  } else if (post.isError) {
    content = (
      <ErrorState
        title="Couldn't load this thread"
        error={post.error}
        onRetry={post.refetch}
        isRetrying={post.isFetching}
      />
    )
  }

  if (content) {
    return (
      <PageContainer className="flex flex-col gap-6 py-10">
        {backLink}
        {/* Every page needs an h1; the post title is the h1 once it loads */}
        <h1 className="sr-only">Forum thread</h1>
        {content}
      </PageContainer>
    )
  }

  const {
    id: postId,
    title,
    body,
    category,
    authorName,
    authorRole,
    replyCount,
    voteScore,
    myVote,
    createdAt,
    mine,
    hidden,
  } = post.data!

  // Comments loading; the old page stays (isPlaceholderData) while the next one loads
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
  } else if (comments.isError || !commentPage) {
    replies = (
      <ErrorState
        title="Couldn't load replies"
        titleAs="h3"
        error={comments.error}
        onRetry={comments.refetch}
        isRetrying={comments.isFetching}
      />
    )
  } else if (commentPage.content.length === 0) {
    // totalPages is 0 here, so there is no Pagination either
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
          {commentPage.content.map((comment) => (
            <li key={comment.id}>
              <ForumCommentItem
                postId={postId}
                comment={comment}
                postHidden={hidden}
                onRemoved={() => repliesHeadingRef.current?.focus({ preventScroll: true })}
              />
            </li>
          ))}
        </ul>
        <Pagination
          page={commentPage.page}
          totalPages={commentPage.totalPages}
          onPageChange={changePage}
          className="mt-8"
        />
      </>
    )
  }

  return (
    <PageContainer className="flex flex-col gap-6 py-10">
      {backLink}

      <article className={cardClasses}>
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <ForumAuthor name={authorName} role={authorRole} createdAt={createdAt} />
          <ForumCategoryChip category={category} />
        </div>
        {hidden && (
          <div className="flex flex-col items-start gap-2 rounded-card-sm bg-subtle p-3">
            <ForumHiddenBadge />
            <p className="text-body text-fg-secondary">
              Only you can see this post. Replies and votes are closed.
            </p>
          </div>
        )}
        <h1 className="text-h2 wrap-break-word text-fg">{title}</h1>
        {/* Plain text only: React escapes it, pre-line keeps the line breaks */}
        <p className="whitespace-pre-line wrap-break-word text-body text-fg">{body}</p>
        <ForumPostStats
          voteScore={voteScore}
          replyCount={replyCount}
          votes={
            // Hidden: the plain score instead of the buttons
            hidden ? undefined : (
              <ForumVoteButtons
                postId={postId}
                voteScore={voteScore}
                myVote={myVote}
                onPostGone={onPostGone}
              />
            )
          }
          className="pt-1"
        />
        {mine && (
          <ForumPostActions
            post={post.data!}
            onDeleted={() => leaveDeletedPost('deleted')}
            onPostGone={onPostGone}
          />
        )}
      </article>

      <section aria-labelledby="forum-replies-heading" className="flex flex-col gap-4">
        <div className="flex min-h-9 items-center justify-between gap-3">
          <h2
            id="forum-replies-heading"
            ref={repliesHeadingRef}
            tabIndex={-1}
            className="scroll-mt-20 text-h3 text-fg outline-none"
          >
            Replies
          </h2>
          {isPlaceholderData && <Loader size="sm" label="Updating replies" showLabel />}
        </div>
        {replies}
      </section>

      {!hidden && <ForumReplyBox postId={postId} onPostGone={onPostGone} />}
    </PageContainer>
  )
}
