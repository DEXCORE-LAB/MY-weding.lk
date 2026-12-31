import { formatDayMonthYear } from '../utils/formatRsvpDates'

// Every text on the couple's Invitations page. Never say "sent": we can't know if they pressed send
export const INVITATION_TEXTS = {
  // Banner
  eyebrow: 'Invitations',
  title: 'Share your invitations',
  intro: 'Share an RSVP link with each household, so your guests can reply online.',

  // Summary cards
  summaryLabel: 'Summary of invitations',
  totalGuests: 'Total guests',
  linksMade: 'RSVP links made',
  linksNote: 'Households with a link',

  listHeading: 'Your households',

  // Cards
  noPhone: 'No phone number saved',
  phone: 'Phone',
  share: 'Share invitation',
  shareFor: (name: string) => `Share invitation with "${name}"`,
  addGuestsFirst: 'Add guests first, so the invitation has someone to reply.',
  goToGuests: 'Go to guest list',
  addGuestsFor: (name: string) => `Go to guest list to add guests to "${name}"`,

  // No households
  emptyDescription: 'Add your households and guests first, then share their invitations here.',

  // Message, inside the link window
  messageHeading: 'Invitation message',
  messageLabel: 'Your text',
  messageHint: "Changes aren't saved. When you close this window, the default text comes back.",
  messageSubject: 'Your text',
  messageEmpty: 'Write a text first, or use "Reset text"',
  messageTooLong: (max: number) => `Use ${max} characters or fewer`,
  resetText: 'Reset text',
  addedForYou: 'Added below your text for you:',
  fullMessage: 'Full message',
  messageLoading: 'Preparing the message',
  deadlinePassed: (deadline: string) =>
    `The reply deadline was ${formatDayMonthYear(deadline)}, so guests can't reply now. Set a new deadline below before you share this message.`,
  copyMessage: 'Copy message',
  messageCopied: 'Message copied.',
  messageCopyFailed: "Couldn't copy the message. It's selected: press Ctrl+C to copy it.",
  openWhatsApp: 'Open WhatsApp',
  whatsAppNumber: (number: string) => `Opens a chat with +${number}. You press send in WhatsApp.`,
  whatsAppNoNumber:
    "There's no phone number we can use for this household, so you choose the contact in WhatsApp.",
  replaceWarning:
    'The old link stops working at once, also for guests who already have it. You need to share the new link with them. Answers already given are kept, and so is the deadline.',
} as const
