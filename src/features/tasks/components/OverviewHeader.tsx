import type { Ref } from 'react'
import { districtLabel } from '../../../constants/districts'
import { useAuth } from '../../../hooks/useAuth'
import type { WeddingDetails } from '../types/wedding'
import { formatDate } from '../utils/formatDate'

// "Bride & Groom", or the only name there is; '' without any
function coupleNames(fullName: string | null | undefined) {
  return (fullName ?? '')
    .split('&')
    .map((name) => name.trim())
    .filter(Boolean)
    .join(' & ')
}

type OverviewHeaderProps = {
  // undefined while loading or failed; the "Days to go" card shows that
  wedding?: WeddingDetails
  titleRef: Ref<HTMLHeadingElement>
}

export default function OverviewHeader({ wedding, titleRef }: OverviewHeaderProps) {
  const { user } = useAuth()
  const names = coupleNames(user?.fullName)
  const details = wedding
    ? [
        wedding.weddingDate && formatDate(wedding.weddingDate),
        wedding.venueName,
        wedding.district && districtLabel(wedding.district),
      ].filter(Boolean)
    : []

  return (
    <header className="flex flex-col gap-2 rounded-card bg-linear-to-r from-primary to-secondary px-5 py-8 text-on-brand sm:px-8">
      <h1 ref={titleRef} tabIndex={-1} className="text-h2 break-words outline-none sm:text-h1">
        {names ? `Hello, ${names}` : 'Hello!'}
      </h1>
      <p className="text-body break-words">
        {details.length > 0 ? details.join(' · ') : 'Here is your wedding planning at a glance.'}
      </p>
    </header>
  )
}
