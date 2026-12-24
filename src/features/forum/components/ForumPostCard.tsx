import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { useAreaRoutes } from '../../../hooks/useAreaRoutes'
import ForumCategoryChip from './ForumCategoryChip'
import type { ForumListOrigin, ForumPostSummary, ForumThreadLinkState } from '../types/forum'
import ForumAuthor from './ForumAuthor'
import ForumPostStats from './ForumPostStats'

type ForumPostCardProps = {
  post: Omit<ForumPostSummary, 'myVote' | 'hidden'>
  // The list this card is in, so the thread links back to it
  from?: ForumListOrigin
  // Only for pages outside the public and couple forum (admin)
  to?: string
  // Shown under the author, e.g. "Hidden by admin"
  notice?: ReactNode
}

export default function ForumPostCard({ post, from = 'forum', to, notice }: ForumPostCardProps) {
  const links = useAreaRoutes()
  const location = useLocation()
  const { title, excerpt, category, authorName, authorRole, replyCount, voteScore, createdAt } = post
  const linkState: ForumThreadLinkState = { listSearch: location.search, from }

  return (
    <article className="group relative flex h-full flex-col gap-3 rounded-card border border-line-subtle bg-surface p-4 transition hover:border-line-default has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-line-secondary sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <ForumAuthor name={authorName} role={authorRole} createdAt={createdAt} />
        <ForumCategoryChip category={category} />
      </div>
      {notice}

      <h3 className="text-h3 text-fg">
        {/* The ::after stretches the link over the whole card */}
        <Link
          to={to ?? links.forumThread(post.id)}
          state={linkState}
          className="decoration-line-secondary underline-offset-2 group-hover:underline after:absolute after:inset-0 after:rounded-card focus-visible:outline-none"
        >
          {title}
        </Link>
      </h3>

      <p className="line-clamp-3 text-body text-fg">{excerpt}</p>

      <ForumPostStats voteScore={voteScore} replyCount={replyCount} className="mt-auto pt-1" />
    </article>
  )
}
