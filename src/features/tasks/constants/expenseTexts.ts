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
