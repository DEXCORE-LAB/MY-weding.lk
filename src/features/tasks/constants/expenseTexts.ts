// Every text in the budget page's expenses section (approved by LP)
export const EXPENSE_TEXTS = {
  heading: 'Expenses',
  intro: "Costs that aren't on a vendor task.",
  filterLabel: 'Category',
  allCategories: 'All categories',
  count: (total: number) =>
    `${total.toLocaleString('en-LK')} ${total === 1 ? 'expense' : 'expenses'}`,
  paid: (date: string) => `Paid ${date}`,
  toBePaid: (date: string) => `To be paid ${date}`,
  noDate: 'No date',
  empty: 'No expenses yet',
  emptyDescription: 'Expenses you add will show up here.',
  emptyCategory: 'No expenses in this category',
  showAll: 'Show all expenses',
  loading: 'Loading expenses',
  updating: 'Updating expenses',
  loadError: "Couldn't load expenses",
  updateError: "Couldn't update your expenses.",

  // Add
  add: 'Add expense',
  noCategories: 'Add a category first. Every expense needs one.',
  addTitle: 'Add an expense',
  formIntro: "Only for costs that aren't on a vendor task, so nothing is counted twice.",
  titleLabel: 'What was it for?',
  titlePlaceholder: 'e.g. Poruwa items',
  categoryLabel: 'Category',
  categoryPlaceholder: 'Choose a category',
  amountLabel: 'Amount',
  amountHint: 'In LKR',
  amountPlaceholder: 'e.g. 12,500',
  dateLabel: 'Date paid (optional)',
  dateHint: "Leave it empty if you're not sure.",
  noteLabel: 'Note (optional)',
  added: (title: string) => `"${title}" added`,
  categoryGone: 'This category no longer exists. Choose another one.',

  // Edit
  edit: (title: string) => `Edit "${title}"`,
  editTitle: 'Edit expense',
  save: 'Save changes',
  saved: (title: string) => `"${title}" saved`,

  // Delete
  delete: (title: string) => `Delete "${title}"`,
  deleteTitle: 'Delete this expense?',
  // With the amount: two expenses can have the same title
  deleteMessage: (title: string, amount: string) =>
    `"${title}" (${amount}) will be removed from your budget. This can't be undone.`,
  cancel: 'Cancel',
  confirmDelete: 'Delete',
  deleted: (title: string) => `"${title}" deleted`,
  gone: 'This expense no longer exists.',
} as const
