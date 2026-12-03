import { Link } from 'react-router'
import type { LegalSection } from '../types/legal'
import { cn } from '../../../utils/cn'

type LegalTableOfContentsProps = {
  sections: LegalSection[]
  className?: string
}

// className is for layout only
export default function LegalTableOfContents({ sections, className }: LegalTableOfContentsProps) {
  return (
    <nav
      aria-label="On this page"
      className={cn('rounded-card-sm border border-line-default bg-surface p-4', className)}
    >
      {/* The nav's aria-label already says this to screen readers */}
      <p aria-hidden="true" className="mb-2 px-3 text-label uppercase text-fg-secondary">
        On this page
      </p>
      <ol className="flex flex-col gap-0.5">
        {sections.map((section) => (
          <li key={section.id}>
            <Link
              to={`#${section.id}`}
              className="block rounded-input px-3 py-1.5 text-body text-fg-secondary transition hover:bg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
            >
              {section.title}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  )
}
