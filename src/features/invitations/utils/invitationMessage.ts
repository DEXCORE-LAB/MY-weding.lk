import { todayInColombo } from '../../guests/schemas/deadlineSchema'
import { formatDayMonthYear } from './formatRsvpDates'

export type CoupleNames = {
  brideName: string | null
  groomName: string | null
}

// The link stays open until the end of the deadline day, Sri Lanka time. yyyy-mm-dd compares fine as text
export function isDeadlinePassed(deadline: string | null) {
  return deadline !== null && deadline < todayInColombo()
}

// The text the couple sends to a household
export function invitationMessage(
  { brideName, groomName }: CoupleNames,
  url: string,
  deadline: string | null,
) {
  const lines = [
    brideName && groomName
      ? `You're invited to ${brideName} & ${groomName}'s wedding!`
      : "You're invited to our wedding!",
    // Nothing after the link, so a full stop can't become part of it
    `Please reply here: ${url}`,
  ]
  // A date that has passed would only confuse the guests
  if (deadline && !isDeadlinePassed(deadline)) {
    lines.push(`Reply by ${formatDayMonthYear(deadline)}.`)
  }
  return lines.join('\n')
}
