import { useState } from 'react'
import { Eye, EyeOff, Trash2 } from 'lucide-react'
import Button from '../../../components/ui/Button'
import ConfirmModal from '../../../components/ui/ConfirmModal'
import { notify } from '../../../lib/notify'
import { getErrorCode } from '../../../utils/getErrorCode'
import { getErrorStatus } from '../../../utils/getErrorStatus'
import { FORUM_ERROR_CODES } from '../constants/forumErrorCodes'
import { useAdminForumActions } from '../hooks/useAdminForumActions'
import type { HidePostFormValues } from '../schemas/forumSchemas'
import type { AdminForumPostDetail } from '../types/forum'
import HidePostModal from './HidePostModal'

type AdminForumActionsProps = {
  post: AdminForumPostDetail
  onRemoved: () => void
  // Already deleted, by the author or another admin
  onPostGone: () => void
}

// Hide or show again, and remove for good
export default function AdminForumActions({ post, onRemoved, onPostGone }: AdminForumActionsProps) {
  const [hiding, setHiding] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const { hide, show, removePost, refresh } = useAdminForumActions(post.id)
  const isHidden = post.hidden !== null

  const handleHide = async (values: HidePostFormValues) => {
    try {
      await hide.mutateAsync(values)
    } catch (error) {
      if (getErrorStatus(error) === 404) {
        onPostGone()
        return
      }
      // Other errors stay in the modal
      if (getErrorCode(error) !== FORUM_ERROR_CODES.FORUM_POST_ALREADY_HIDDEN) throw error
      setHiding(false)
      void refresh()
      notify.info('Another admin already hid this post')
      return
    }
    setHiding(false)
    notify.success('Post hidden')
  }

  const handleShow = () => {
    show.mutate(undefined, {
      onSuccess: () => notify.success('Post is visible again'),
      onError: (error) => {
        if (getErrorStatus(error) === 404) onPostGone()
        else notify.error(error, "Couldn't show this post. Please try again.")
      },
    })
  }

  const handleRemove = async () => {
    try {
      await removePost.mutateAsync()
    } catch (error) {
      // Other errors stay in the dialog (ConfirmModal shows them)
      if (getErrorStatus(error) !== 404) throw error
      onPostGone()
      return
    }
    onRemoved()
  }

  return (
    <div className="flex flex-wrap justify-end gap-2 border-t border-line-subtle pt-4">
      {/* One button for both, so it keeps the focus when the post changes */}
      <Button
        variant="outline"
        leftIcon={isHidden ? <Eye aria-hidden="true" /> : <EyeOff aria-hidden="true" />}
        isLoading={show.isPending}
        onClick={isHidden ? handleShow : () => setHiding(true)}
      >
        {isHidden ? 'Show again' : 'Hide post'}
      </Button>
      <Button
        variant="danger"
        leftIcon={<Trash2 aria-hidden="true" />}
        onClick={() => setConfirming(true)}
      >
        Remove post
      </Button>

      {hiding && <HidePostModal onHide={handleHide} onClose={() => setHiding(false)} />}
      <ConfirmModal
        open={confirming}
        onClose={() => setConfirming(false)}
        variant="danger"
        title="Remove this post?"
        message="The post, its replies and votes will be deleted. This can't be undone."
        confirmLabel="Remove post"
        onConfirm={handleRemove}
      />
    </div>
  )
}
