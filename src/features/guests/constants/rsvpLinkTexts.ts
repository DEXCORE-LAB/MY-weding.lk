import { formatDate } from '../utils/formatDate'

// Every text in a household's RSVP link modal
export const RSVP_LINK_TEXTS = {
  open: 'RSVP link',
  openFor: (name: string) => `RSVP link for "${name}"`,
  title: 'RSVP link',
  intro: (name: string) =>
    `Send this link to "${name}". Guests answer for everyone in the household, no login needed.`,
  noGuests: "This household has no guests yet, so the link won't list anyone until you add them.",
  loading: 'Loading the RSVP link',
  loadError: "Couldn't load the RSVP link",
  done: 'Done',

  // No link yet
  none: "This household doesn't have an RSVP link yet.",
  create: 'Create link',
  created: 'Link created. Copy it and send it to the household.',

  // Copy
  linkLabel: 'Link',
  copy: 'Copy link',
  copied: 'Link copied.',
  copyFailed: "Couldn't copy the link. It's selected: press Ctrl+C to copy it.",

  // New link
  replace: 'Make a new link',
  replaceWarning:
    'The old link stops working at once. Answers already given are kept, and so is the deadline.',
  replaceConfirm: 'Make new link',
  replaceCancel: 'Keep this link',
  replaced: 'New link made. The old one no longer works, so send this one again.',

  // Deadline
  deadlineHeading: 'Reply deadline',
  deadlineCurrent: (deadline: string | null) =>
    deadline
      ? `Guests can reply until the end of ${formatDate(deadline)} (Sri Lanka time).`
      : 'No deadline: guests can reply at any time.',
  deadlineLabel: 'Reply by (optional)',
  deadlineHint: 'Leave it empty for no deadline.',
  deadlineSave: 'Save deadline',
  deadlineRemove: 'Remove deadline',
  deadlineSaved: (deadline: string | null) =>
    deadline ? `Deadline set to ${formatDate(deadline)}.` : 'Deadline removed.',
  deadlineInPast: 'Choose today or a later date',
} as const
