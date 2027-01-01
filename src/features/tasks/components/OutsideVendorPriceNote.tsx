import { Fragment } from 'react'
import { Link } from 'react-router'
import FormAlert from '../../../components/form/FormAlert'
import { ROUTES } from '../../../constants/routes'
import type { Task } from '../types/task'

// The price is optional, so this only tells the couple what the budget leaves out (SMW-143)
export default function OutsideVendorPriceNote({ tasks }: { tasks: readonly Task[] }) {
  const unpriced = tasks.filter(
    (task) => task.externalVendorName !== null && task.externalPrice === null,
  )
  if (unpriced.length === 0) return null

  return (
    <FormAlert variant="info" className="mb-4">
      <span className="break-words">
        {unpriced.length === 1
          ? "An outside vendor has no price, so your budget doesn't count it: "
          : "Some outside vendors have no price, so your budget doesn't count them: "}
        {unpriced.map((task, index) => (
          <Fragment key={task.id}>
            {index > 0 && ', '}
            <Link
              to={ROUTES.coupleTaskDetail(task.id)}
              className="text-fg-brand underline underline-offset-4 hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
            >
              {task.title}
            </Link>
          </Fragment>
        ))}
        {/* Easy to mix up with the estimate in Edit task */}
        {'. To add a price, open the task and choose "Change status". Your estimate isn\'t counted.'}
      </span>
    </FormAlert>
  )
}
