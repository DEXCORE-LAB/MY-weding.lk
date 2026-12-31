import type { RsvpFilter } from '../utils/householdReplies'
import { formatDayMonthYear } from '../utils/formatRsvpDates'

const number = (value: number) => value.toLocaleString('en-LK')

// Every text on the couple's RSVPs page
export const RSVP_MANAGEMENT_TEXTS = {
  // Banner
  eyebrow: 'RSVP',
  title: 'Guest responses',
  intro: "See who is coming, who hasn't replied yet, and the messages from your guests.",

  // Summary cards
  summaryLabel: 'Summary of answers',
  shareOfGuests: (count: number, total: number) =>
    `${Math.round((count / total) * 100)}% of ${number(total)} ${total === 1 ? 'guest' : 'guests'}`,

  listHeading: 'Replies by household',
  loadError: "Couldn't load your replies",
  updateError: "Couldn't update your replies.",

  replyCount: (replied: number, total: number) =>
    `${number(replied)} of ${number(total)} ${total === 1 ? 'household' : 'households'} replied`,
  noReplies: 'Share an RSVP link with each household, so your guests can reply online.',

  // Filter
  filterLabel: 'Filter by reply',
  filters: {
    all: 'All',
    replied: 'Replied',
    'not-replied': 'Not replied',
  } satisfies Record<RsvpFilter, string>,

  // Empty states
  emptyDescription: 'Add your households and guests first. Their replies show up here.',
  goToGuests: 'Go to guest list',
  noneReplied: 'No households have replied yet',
  noneRepliedDescription: 'A household has replied when every guest in it has an answer.',
  noneWaiting: 'No households left to reply',
  noneWaitingDescription: 'Every household with guests has replied.',
  noGuestsAnywhere: 'No households with guests yet',
  noGuestsAnywhereDescription: 'Add guests to your households, then share their RSVP links.',
  showAll: 'Show all households',

  // Card
  replied: 'Replied',
  noReply: 'No reply',
  partlyReplied: (answered: number, total: number) =>
    `Partly replied: ${number(answered)} of ${number(total)} answered`,
  addGuestsFirst: 'Add guests first',
  guestsOf: (name: string) => `Guests of "${name}"`,
  waitingGuestsOf: (name: string) => `Guests of "${name}" who haven't replied`,
  addedByYou: 'Added by you',
  message: 'Message',
  lastReply: 'Last reply through the link:',
  sriLankaTime: '(Sri Lanka time)',
  noLink: 'No RSVP link yet',
  noDeadline: 'No reply deadline',
  replyBy: (deadline: string) => `Reply by ${formatDayMonthYear(deadline)}`,
  deadlinePassed: (deadline: string) => `Reply deadline passed on ${formatDayMonthYear(deadline)}`,
  changeAnswers: 'Change answers',
  changeAnswersOf: (name: string) => `Change answers of "${name}" in the guest list`,
} as const
