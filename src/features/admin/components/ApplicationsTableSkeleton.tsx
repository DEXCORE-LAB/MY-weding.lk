import Loader from '../../../components/ui/Loader'
import Skeleton from '../../../components/ui/Skeleton'
import {
  cellClasses,
  headCellClasses,
  tableClasses,
  tableWrapperClasses,
} from './applicationTableClasses'

const COLUMNS = ['Business', 'Category', 'Submitted', 'Proof']

// Same shape as ApplicationsTable, for the first load
export default function ApplicationsTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div>
      <Loader label="Loading applications" className="sr-only" />
      <div className={tableWrapperClasses} aria-hidden="true">
        <table className={tableClasses}>
          <thead>
            <tr>
              {COLUMNS.map((column) => (
                <th key={column} className={headCellClasses}>
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }, (_, i) => (
              <tr key={i}>
                {COLUMNS.map((column) => (
                  <td key={column} className={cellClasses}>
                    <Skeleton className="h-4 w-3/4 rounded-pill" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
