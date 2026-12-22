import type { MouseEvent } from 'react'
import { Link } from 'react-router'
import { buttonClasses } from '../../../components/ui/buttonStyles'
import type { ApplicationSummary } from '../types/vendorApplication'
import { formatDate } from '../utils/formatDateTime'
import { cn } from '../../../utils/cn'
import ApplicationStatusBadge from './ApplicationStatusBadge'
import SubmissionType from './SubmissionType'
import VendorAvatar from './VendorAvatar'
import {
  TABLE_COLUMNS,
  cellClasses,
  headCellClasses,
  tableClasses,
  tableWrapperClasses,
} from './applicationTableClasses'

type ApplicationsTableProps = {
  applications: ApplicationSummary[]
  caption: string
  busy?: boolean
  // Where Review / View goes: the side panel or the detail page
  linkTo: (id: number) => string
  // The one open in the side panel
  selectedId?: string
  // Set when the link opens the side panel, so the page must not scroll
  onSelect?: () => void
}

// Scrolls sideways on small screens instead of squashing the columns
export default function ApplicationsTable({
  applications,
  caption,
  busy = false,
  linkTo,
  selectedId,
  onSelect,
}: ApplicationsTableProps) {
  const handleClick = (event: MouseEvent) => {
    // Ctrl/Cmd/Shift click opens a new tab instead
    if (event.ctrlKey || event.metaKey || event.shiftKey) return
    onSelect?.()
  }

  return (
    <div className={tableWrapperClasses}>
      <table className={tableClasses} aria-busy={busy}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {TABLE_COLUMNS.map((column) => (
              <th key={column} scope="col" className={headCellClasses}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {applications.map((application) => {
            const selected = String(application.id) === selectedId
            return (
              <tr key={application.id} className={cn(selected && 'bg-subtle')}>
                <th scope="row" className={cn(cellClasses, 'font-normal')}>
                  <span className="flex items-center gap-3">
                    <VendorAvatar name={application.businessName} />
                    <span className="min-w-0">
                      <span className="block font-semibold wrap-anywhere text-fg">
                        {application.businessName}
                      </span>
                      <span className="block text-small text-fg-secondary">
                        {application.category.name}
                      </span>
                    </span>
                  </span>
                </th>
                <td className={cn(cellClasses, 'text-fg')}>
                  <SubmissionType application={application} />
                </td>
                <td className={cn(cellClasses, 'whitespace-nowrap text-fg')}>
                  <time dateTime={application.submittedAt}>
                    {formatDate(application.submittedAt)}
                  </time>
                </td>
                <td className={cellClasses}>
                  <ApplicationStatusBadge status={application.status} />
                </td>
                <td className={cellClasses}>
                  <Link
                    to={linkTo(application.id)}
                    preventScrollReset={onSelect !== undefined}
                    onClick={handleClick}
                    aria-current={selected ? 'true' : undefined}
                    className={buttonClasses({ variant: 'secondary' })}
                  >
                    {application.status === 'PENDING' ? 'Review' : 'View'}
                    <span className="sr-only"> {application.businessName}</span>
                  </Link>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
