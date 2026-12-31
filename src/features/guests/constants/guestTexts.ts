// Texts for the guest list page's numbers and guests section
export const GUEST_TEXTS = {
  // Banner
  eyebrow: 'Guest management',
  pageTitle: 'Guest list',
  pageIntro: "Your households, their guests and who's coming, in one place.",

  // Summary cards
  summaryError: "Couldn't load your guest numbers.",
  inHouseholds: (total: number) =>
    `in ${total.toLocaleString('en-LK')} ${total === 1 ? 'household' : 'households'}`,
  readyToInvite: 'Ready to invite',
  readyNote: 'Households with a phone or email',

  // Bulk upload: no backend yet, so the button is off
  uploadHeading: 'Bulk upload CSV',
  uploadDescription: 'Add many guests at once from a CSV file.',
  uploadButton: 'Upload CSV',
  comingSoon: 'Coming soon',

  heading: 'Guests',
  intro: 'Everyone you invite, with their reply.',
  searchLabel: 'Search guests',
  searchPlaceholder: 'Search by name',
  search: 'Search',
  filterLabel: 'Filter by reply',
  sideLabel: 'Side',
  allSides: 'All sides',
  householdLabel: 'Household',
  allHouseholds: 'All households',
  count: (total: number) =>
    `${total.toLocaleString('en-LK')} ${total === 1 ? 'guest' : 'guests'}`,
  table: 'Table',
  empty: 'No guests yet',
  emptyDescription: 'Guests you add will show up here.',
  emptyNoHouseholds: 'Add a household first, then add its guests.',
  emptyFiltered: 'No guests match',
  emptyFilteredDescription: 'Try another search or filter.',
  showAll: 'Show all guests',
  loading: 'Loading guests',
  updating: 'Updating guests',
  loadError: "Couldn't load your guests",
  updateError: "Couldn't update your guests.",
  householdGone: 'That household no longer exists, so all guests are shown.',
  showGuests: 'Show guests',
  showGuestsOf: (household: string) => `Show guests of "${household}"`,

  // Add
  add: 'Add guest',
  noHouseholds: 'Add a household first. Every guest belongs to one.',
  addTitle: 'Add a guest',
  formIntro: 'One person on your guest list.',
  nameLabel: 'Full name',
  namePlaceholder: 'e.g. Nimal Perera',
  householdPlaceholder: 'Choose a household',
  sideHint: "Filled in from the household. Change it if this guest is on the other side.",
  sidePlaceholder: 'Choose a side',
  replyLabel: 'Reply',
  replyHint: "Guests can also answer through their household's RSVP link.",
  tableLabel: 'Table (optional)',
  tableHint: 'e.g. Table 7. Only for guests who are attending.',
  added: (name: string) => `"${name}" added`,
  householdGoneField: 'This household no longer exists. Choose another one.',
  tableNeedsAccepted: 'Only guests who are attending can get a table.',

  // Edit
  edit: (name: string) => `Edit "${name}"`,
  editTitle: 'Edit guest',
  save: 'Save changes',
  saved: (name: string) => `"${name}" saved`,

  // Delete
  delete: (name: string) => `Delete "${name}"`,
  deleteTitle: 'Delete this guest?',
  // With the household: two guests can have the same name
  deleteMessage: (name: string, household: string) =>
    `"${name}" (${household}) will be removed from your guest list. This can't be undone.`,
  cancel: 'Cancel',
  confirmDelete: 'Delete',
  deleted: (name: string) => `"${name}" deleted`,
  gone: 'This guest no longer exists.',
} as const
