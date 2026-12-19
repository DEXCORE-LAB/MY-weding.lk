// Every text in the guest list page's households section
export const HOUSEHOLD_TEXTS = {
  heading: 'Households',
  intro: 'A household is one family or group. Each household gets its own RSVP link.',
  guestCount: (count: number) =>
    count === 0
      ? 'No guests yet'
      : `${count.toLocaleString('en-LK')} ${count === 1 ? 'guest' : 'guests'}`,
  email: 'Email',
  phone: 'Phone',
  notes: 'Notes',
  empty: 'No households yet',
  emptyDescription: 'Add a household first, then add its guests.',
  loading: 'Loading households',
  loadError: "Couldn't load your households",
  updateError: "Couldn't update your households.",
} as const
