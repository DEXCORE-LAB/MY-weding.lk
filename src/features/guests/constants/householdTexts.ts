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

  // Add
  add: 'Add household',
  addTitle: 'Add a household',
  formIntro: 'One family or group that gets one RSVP link.',
  nameLabel: 'Household name',
  namePlaceholder: 'e.g. Perera family',
  sideLabel: 'Side',
  sidePlaceholder: 'Choose a side',
  emailLabel: 'Contact email (optional)',
  phoneLabel: 'Contact phone (optional)',
  phoneHint: 'e.g. +94771234567',
  notesLabel: 'Notes (optional)',
  notesHint: 'Only you can see these.',
  added: (name: string) => `"${name}" added`,

  // Edit
  edit: (name: string) => `Edit "${name}"`,
  editTitle: 'Edit household',
  save: 'Save changes',
  saved: (name: string) => `"${name}" saved`,

  // Delete
  delete: (name: string) => `Delete "${name}"`,
  deleteTitle: 'Delete this household?',
  // The backend deletes the guests and the link with it
  deleteMessage: (name: string, guestCount: number) => {
    const guests =
      guestCount === 1 ? 'its guest' : `its ${guestCount.toLocaleString('en-LK')} guests`
    const what = guestCount === 0 ? `"${name}"` : `"${name}" and ${guests}`
    return `${what} will be removed. If it has an RSVP link, the link will stop working. This can't be undone.`
  },
  cancel: 'Cancel',
  confirmDelete: 'Delete',
  deleted: (name: string) => `"${name}" deleted`,
  gone: 'This household no longer exists.',
} as const
