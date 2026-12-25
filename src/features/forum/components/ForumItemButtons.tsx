import type { RefObject } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import Button from '../../../components/ui/Button'

type ForumItemButtonsProps = {
  // For screen readers: "Edit your post"
  item: 'post' | 'reply'
  // Left out = no Edit button
  onEdit?: () => void
  onDelete: () => void
  editRef?: RefObject<HTMLButtonElement | null>
}

// Edit and Delete on your own post or reply
export default function ForumItemButtons({
  item,
  onEdit,
  onDelete,
  editRef,
}: ForumItemButtonsProps) {
  return (
    <div className="flex shrink-0 gap-2">
      {onEdit && (
        <Button
          ref={editRef}
          variant="outline"
          leftIcon={<Pencil aria-hidden="true" />}
          aria-label={`Edit your ${item}`}
          onClick={onEdit}
        >
          Edit
        </Button>
      )}
      <Button
        variant="outline"
        leftIcon={<Trash2 aria-hidden="true" />}
        aria-label={`Delete your ${item}`}
        onClick={onDelete}
      >
        Delete
      </Button>
    </div>
  )
}
