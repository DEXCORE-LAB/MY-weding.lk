import { useEffect, useRef, useState } from 'react'
import ConfirmModal from '../../../components/ui/ConfirmModal'
import { notify } from '../../../lib/notify'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { useForumCommentActions } from '../hooks/useForumCommentActions'
import type { ForumReplyFormValues } from '../schemas/forumSchemas'
import type { ForumComment } from '../types/forum'
import EditCommentForm from './EditCommentForm'
import ForumAuthor from './ForumAuthor'
import ForumItemButtons from './ForumItemButtons'

const GONE_MESSAGE = 'This reply is no longer available'

type ForumCommentItemProps = {
  postId: string
  comment: ForumComment
  // The post is hidden by an admin: replies can be deleted, not edited
  postHidden: boolean
  // The reply is gone, so the page moves the focus
  onRemoved: () => void
}

// Plain text only: React escapes it, pre-line keeps the line breaks
export default function ForumCommentItem({
  postId,
  comment,
  postHidden,
  onRemoved,
}: ForumCommentItemProps) {
  const { id, body, authorName, authorRole, createdAt, mine } = comment
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const { update, remove } = useForumCommentActions(postId, id)

  // The buttons are hidden while editing, so give Edit the focus back afterwards
  const editRef = useRef<HTMLButtonElement>(null)
  const wasEditing = useRef(false)
  useEffect(() => {
    if (wasEditing.current && !editing) editRef.current?.focus()
    wasEditing.current = editing
  }, [editing])

  const handleSave = async (values: ForumReplyFormValues) => {
    try {
      await update.mutateAsync(values)
    } catch (error) {
      if (getErrorStatus(error) !== 404) throw error
      notify.error(GONE_MESSAGE)
      setEditing(false)
      onRemoved()
      return
    }
    notify.success('Reply updated')
    setEditing(false)
  }

  const handleDelete = async () => {
    try {
      await remove.mutateAsync()
      notify.success('Reply deleted')
    } catch (error) {
      // Other errors stay in the dialog (ConfirmModal shows them)
      if (getErrorStatus(error) !== 404) throw error
      notify.error(GONE_MESSAGE)
    }
    onRemoved()
  }

  return (
    <article className="flex flex-col gap-3 rounded-card border border-line-subtle bg-surface p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <ForumAuthor name={authorName} role={authorRole} createdAt={createdAt} />
        {mine && !editing && (
          <ForumItemButtons
            item="reply"
            editRef={editRef}
            onEdit={postHidden ? undefined : () => setEditing(true)}
            onDelete={() => setConfirming(true)}
          />
        )}
      </div>
      {editing ? (
        <EditCommentForm body={body} onSave={handleSave} onCancel={() => setEditing(false)} />
      ) : (
        <p className="whitespace-pre-line wrap-break-word text-body text-fg">{body}</p>
      )}
      <ConfirmModal
        open={confirming}
        onClose={() => setConfirming(false)}
        variant="danger"
        title="Delete this reply?"
        message="Your reply will be deleted. This can't be undone."
        confirmLabel="Delete reply"
        onConfirm={handleDelete}
      />
    </article>
  )
}
