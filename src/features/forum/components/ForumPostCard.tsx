import { Link } from 'react-router'
import { ArrowBigUp, MessageSquare } from 'lucide-react'
import { useAreaRoutes } from '../../../hooks/useAreaRoutes'
import { forumCategoryLabel } from '../constants/forumCategories'
import type { ForumAuthorRole, ForumPostSummary } from '../types/forum'

const ROLE_LABELS: Record<ForumAuthorRole, string> = {
  COUPLE: 'Couple',
  VENDOR: 'Vendor',
}

// e.g. 28 Nov 2026
const dateFormat = new Intl.DateTimeFormat('en-LK', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

function formatPostDate(iso: string) {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '' : dateFormat.format(date)
}

// First letter of the first and last word, e.g. "Nadeesha & Kasun" -> "NK"
function getInitials(name: string) {
  const words = name.split(/\s+/).filter((word) => /^\p{L}/u.test(word))
  if (words.length === 0) return '?'
  const first = Array.from(words[0])[0]
  const last = words.length > 1 ? Array.from(words[words.length - 1])[0] : ''
  return (first + last).toUpperCase()
}

const pillClasses =
  'flex h-7 items-center gap-1.5 rounded-pill bg-subtle px-3 text-small font-medium text-fg'

type ForumPostCardProps = {
  post: ForumPostSummary
}

export default function ForumPostCard({ post }: ForumPostCardProps) {
  const links = useAreaRoutes()
  const { title, excerpt, category, authorName, authorRole, replyCount, voteScore, createdAt } = post

  return (
    <article className="group relative flex h-full flex-col gap-3 rounded-card border border-line-subtle bg-surface p-4 transition hover:border-line-default has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-line-secondary sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-soft text-small font-semibold text-fg-secondary"
          >
            {getInitials(authorName)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-body font-medium text-fg">{authorName}</p>
            <p className="text-small text-fg-secondary">
              {ROLE_LABELS[authorRole]}
              <span aria-hidden="true"> · </span>
              <span className="sr-only">, </span>
              <time dateTime={createdAt}>{formatPostDate(createdAt)}</time>
            </p>
          </div>
        </div>
        <span className="rounded-pill bg-soft px-2.5 py-0.5 text-small font-medium text-fg">
          {forumCategoryLabel(category)}
        </span>
      </div>

      <h3 className="text-h3 text-fg">
        {/* The ::after stretches the link over the whole card */}
        <Link
          to={links.forumThread(post.id)}
          className="decoration-line-secondary underline-offset-2 group-hover:underline after:absolute after:inset-0 after:rounded-card focus-visible:outline-none"
        >
          {title}
        </Link>
      </h3>

      <p className="line-clamp-3 text-body text-fg">{excerpt}</p>

      <div className="mt-auto flex items-center justify-between gap-4 pt-1">
        <p className={pillClasses}>
          <ArrowBigUp className="size-4 shrink-0" aria-hidden="true" />
          <span className="sr-only">Vote score</span>
          {voteScore}
        </p>
        <p className={pillClasses}>
          <MessageSquare className="size-3.5 shrink-0" aria-hidden="true" />
          {replyCount}
          <span className="sr-only">{replyCount === 1 ? 'reply' : 'replies'}</span>
        </p>
      </div>
    </article>
  )
}
