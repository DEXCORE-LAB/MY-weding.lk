import { Compass } from 'lucide-react'
import { Link } from 'react-router'
import PageContainer from '../../../components/layout/PageContainer'
import ButtonLink from '../../../components/ui/ButtonLink'
import { ROUTES } from '../../../constants/routes'

// SMW-70 — shown by the catch-all (*) route inside PublicLayout
export default function NotFoundPage() {
  return (
    <PageContainer className="py-10">
      {/* React 19 moves this into <head>; removed again when the page unmounts */}
      <title>Page not found – Start My Wedding</title>
      <div className="mx-auto flex max-w-md flex-col items-center gap-6 py-8 text-center sm:py-16">
        <span className="flex size-16 items-center justify-center rounded-pill bg-soft text-fg-secondary">
          <Compass className="size-8" aria-hidden="true" />
        </span>

        <div className="flex flex-col gap-2">
          <p className="text-label uppercase text-fg-secondary">Error 404</p>
          <h1 className="text-h2 text-fg sm:text-h1">Page not found</h1>
          <p className="text-body-lg text-fg-secondary">
            The page may have moved, or the link might be wrong. Let&apos;s get you back on
            track.
          </p>
        </div>

        {/* Stacked full width on mobile, side by side from sm */}
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <ButtonLink to={ROUTES.HOME}>Back to home</ButtonLink>
          <ButtonLink to={ROUTES.VENDORS} variant="outline">
            Browse vendors
          </ButtonLink>
        </div>

        <p className="text-body text-fg-secondary">
          Still stuck?{' '}
          <Link
            to={ROUTES.CONTACT}
            className="font-semibold text-fg-secondary underline underline-offset-4 transition hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
          >
            Contact us
          </Link>
        </p>
      </div>
    </PageContainer>
  )
}
