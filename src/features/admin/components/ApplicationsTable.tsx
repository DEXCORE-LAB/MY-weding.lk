import { Link } from 'react-router'
import { FileText, Link2 } from 'lucide-react'
import { ROUTES } from '../../../constants/routes'
import type { ApplicationSummary } from '../types/vendorApplication'
import { formatDateTime } from '../utils/formatDateTime'
import { cn } from '../../../utils/cn'
import {
  cellClasses,
  headCellClasses,
  tableClasses,
  tableWrapperClasses,
} from './applicationTableClasses'

type ApplicationsTableProps = {
  applications: ApplicationSummary[]
  caption: string
  busy?: boolean
}

// Scrolls sideways on small screens instead of squashing the columns
export default function ApplicationsTable({
  applications,
  caption,
  busy = false,
}: ApplicationsTableProps) {
  return (
    <div className={tableWrapperClasses}>
      <table className={tableClasses} aria-busy={busy}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col" className={headCellClasses}>
              Business
            </th>
            <th scope="col" className={headCellClasses}>
              Category
            </th>
            <th scope="col" className={headCellClasses}>
              Submitted
            </th>
            <th scope="col" className={headCellClasses}>
              Proof
            </th>
          </tr>
        </thead>
        <tbody>
          {applications.map((application) => (
            <tr key={application.id}>
              <th scope="row" className={cn(cellClasses, 'font-normal')}>
                <Link
                  to={ROUTES.adminVendorApproval(application.id)}
                  className="font-medium text-fg-brand underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
                >
                  {application.businessName}
                </Link>
                {application.email && (
                  <span className="block text-small break-all text-fg-secondary">
                    {application.email}
                  </span>
                )}
              </th>
              <td className={cn(cellClasses, 'text-fg')}>{application.category.name}</td>
              <td className={cn(cellClasses, 'whitespace-nowrap text-fg')}>
                <time dateTime={application.submittedAt}>
                  {formatDateTime(application.submittedAt)}
                </time>
              </td>
              <td className={cn(cellClasses, 'whitespace-nowrap')}>
                {application.hasProof ? (
                  <span className="inline-flex items-center gap-1.5 text-fg">
                    <FileText className="size-4 shrink-0 text-fg-brand" aria-hidden="true" />
                    PDF
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-fg-secondary">
                    <Link2 className="size-4 shrink-0" aria-hidden="true" />
                    Social link only
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
