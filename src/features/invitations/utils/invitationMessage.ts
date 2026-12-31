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

// Characters of the couple's own text. Sinhala and Tamil get about 9 times longer in the WhatsApp link
export const MAX_INVITATION_TEXT = 500

// The part the couple can change (SMW-153)
export function defaultInvitationText({ brideName, groomName }: CoupleNames) {
  return brideName && groomName
    ? `You're invited to ${brideName} & ${groomName}'s wedding!`
    : "You're invited to our wedding!"
}

// The part they can't change, so the link never gets lost
export function replyLines(url: string, deadline: string | null) {
  // Nothing after the link, so a full stop can't become part of it
  const lines = [`Please reply here: ${url}`]
  // A date that has passed would only confuse the guests
  if (deadline && !isDeadlinePassed(deadline)) {
    lines.push(`Reply by ${formatDayMonthYear(deadline)}.`)
  }
  return lines.join('\n')
}

// What the household gets
export function invitationMessage(text: string, reply: string) {
  return `${text.trim()}\n\n${reply}`
}

export function invitationTextProblem(text: string): 'empty' | 'too-long' | null {
  const { length } = text.trim()
  if (length === 0) return 'empty'
  return length > MAX_INVITATION_TEXT ? 'too-long' : null
}
