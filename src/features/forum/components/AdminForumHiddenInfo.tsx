import { formatDateTime } from '../../admin/utils/formatDateTime'
import type { ForumHiddenInfo } from '../types/forum'
import ForumHiddenBadge from './ForumHiddenBadge'

// Why, who and when: for admins only, the author never sees the reason
export default function AdminForumHiddenInfo({ hidden }: { hidden: ForumHiddenInfo }) {
  return (
    <div className="flex flex-col items-start gap-1.5 rounded-card-sm bg-subtle p-3">
      <ForumHiddenBadge label="Hidden" />
      <p className="max-w-full wrap-break-word text-body text-fg">
        <span className="font-semibold">Reason:</span> {hidden.reason}
      </p>
      <p className="text-small text-fg-secondary">
        {hidden.byName ? `By ${hidden.byName}, ` : ''}
        <time dateTime={hidden.at}>{formatDateTime(hidden.at)}</time>
      </p>
    </div>
  )
}
