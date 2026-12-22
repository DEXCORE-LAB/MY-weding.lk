import { Compass } from 'lucide-react'
import ButtonLink from '../ui/ButtonLink'
import PageContainer from './PageContainer'

type DashboardNotFoundProps = {
  // A built page of the same dashboard, from ROUTES
  to: string
  linkLabel: string
}

// 404 inside a dashboard, so the sidebar stays. The public one is NotFoundPage
export default function DashboardNotFound({ to, linkLabel }: DashboardNotFoundProps) {
  return (
    <PageContainer className="py-10">
      <title>Page not found – Start My Wedding</title>
      <div className="mx-auto flex max-w-md flex-col items-center gap-6 py-8 text-center sm:py-16">
        <span className="flex size-16 items-center justify-center rounded-pill bg-soft text-fg-brand">
          <Compass className="size-8" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-2">
          <p className="text-label uppercase text-fg-brand">Error 404</p>
          <h1 className="text-h2 text-fg sm:text-h1">Page not found</h1>
          <p className="text-body-lg text-fg-secondary">
            The page may have moved, or the link might be wrong.
          </p>
        </div>
        <ButtonLink to={to}>{linkLabel}</ButtonLink>
      </div>
    </PageContainer>
  )
}
