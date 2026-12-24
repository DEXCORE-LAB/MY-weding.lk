import { useState } from 'react'
import ConfirmModal from '../../../components/ui/ConfirmModal'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { useDeleteForumPost } from '../hooks/useDeleteForumPost'
import type { ForumPostDetail } from '../types/forum'
import EditPostModal from './EditPostModal'
import ForumItemButtons from './ForumItemButtons'

type ForumPostActionsProps = {
  post: ForumPostDetail
  onDeleted: () => void
  // Already deleted, e.g. in another tab
  onPostGone: () => void
}

// Edit and delete your own post
export default function ForumPostActions({ post, onDeleted, onPostGone }: ForumPostActionsProps) {
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const deletePost = useDeleteForumPost(post.id)

  const handleDelete = async () => {
    try {
      await deletePost.mutateAsync()
    } catch (error) {
      // Other errors stay in the dialog (ConfirmModal shows them)
      if (getErrorStatus(error) !== 404) throw error
      onPostGone()
      return
    }
    onDeleted()
  }

  return (
    <div className="flex justify-end border-t border-line-subtle pt-4">
      <ForumItemButtons
        item="post"
        onEdit={() => setEditing(true)}
        onDelete={() => setConfirming(true)}
      />
      {editing && (
        <EditPostModal post={post} onClose={() => setEditing(false)} onPostGone={onPostGone} />
      )}
      <ConfirmModal
        open={confirming}
        onClose={() => setConfirming(false)}
        variant="danger"
        title="Delete this post?"
        message="Your post and all of its replies will be deleted. This can't be undone."
        confirmLabel="Delete post"
        onConfirm={handleDelete}
      />
    </div>
  )
}
