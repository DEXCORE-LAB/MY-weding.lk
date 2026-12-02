import type { ForumComment } from '../types/forum'
import ForumAuthor from './ForumAuthor'

type ForumCommentItemProps = {
  comment: ForumComment
}

// Plain text only: React escapes it, pre-line keeps the line breaks
export default function ForumCommentItem({ comment }: ForumCommentItemProps) {
  const { body, authorName, authorRole, createdAt } = comment

  return (
    <article className="flex flex-col gap-3 rounded-card border border-line-subtle bg-surface p-4 sm:p-6">
      <ForumAuthor name={authorName} role={authorRole} createdAt={createdAt} />
      <p className="whitespace-pre-line wrap-break-word text-body text-fg">{body}</p>
    </article>
  )
}
