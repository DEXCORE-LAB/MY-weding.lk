import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ConfirmModal from '../../../components/ui/ConfirmModal'
import { notify } from '../../../lib/notify'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { useAdminForumActions } from '../hooks/useAdminForumActions'
import type { ForumComment } from '../types/forum'
import ForumAuthor from './ForumAuthor'

type AdminForumCommentProps = {
  postId: string
  comment: ForumComment
  // The reply is gone, so the page moves the focus
  onRemoved: () => void
}

// A reply the admin can remove. Plain text only: React escapes it
export default function AdminForumComment({ postId, comment, onRemoved }: AdminForumCommentProps) {
  const { id, body, authorName, authorRole, createdAt } = comment
  const [confirming, setConfirming] = useState(false)
  const { removeComment, refresh } = useAdminForumActions(postId)

  const handleRemove = async () => {
    try {
      await removeComment.mutateAsync(id)
      notify.success('Reply removed')
    } catch (error) {
      // Other errors stay in the dialog (ConfirmModal shows them)
      if (getErrorStatus(error) !== 404) throw error
      notify.info('This reply was already deleted')
      await refresh()
    }
    onRemoved()
  }

  return (
    <article className="flex flex-col gap-3 rounded-card border border-line-subtle bg-surface p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <ForumAuthor name={authorName} role={authorRole} createdAt={createdAt} />
        <Button
          variant="outline"
          leftIcon={<Trash2 aria-hidden="true" />}
          aria-label={`Remove the reply by ${authorName}`}
          onClick={() => setConfirming(true)}
        >
          Remove
        </Button>
      </div>
      <p className="whitespace-pre-line wrap-break-word text-body text-fg">{body}</p>
      <ConfirmModal
        open={confirming}
        onClose={() => setConfirming(false)}
        variant="danger"
        title="Remove this reply?"
        message={`The reply by ${authorName} will be deleted. This can't be undone.`}
        confirmLabel="Remove reply"
        onConfirm={handleRemove}
      />
    </article>
  )
}
