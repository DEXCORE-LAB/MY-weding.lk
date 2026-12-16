// Every text in the budget page's categories section (approved by LP). The "enter a name /
// amount" errors are in the schema
export const BUDGET_CATEGORY_TEXTS = {
  heading: 'Categories',
  planned: 'Planned',
  unallocated: 'Unallocated',
  spent: 'Spent',
  committed: 'Committed',
  remaining: 'Remaining',
  uncategorised: 'Uncategorised',
  uncategorisedNote: 'Prices of tasks with no budget category',
  empty: 'No categories yet',
  emptyDescription: "Add a category to plan how you'll split your budget.",
  // Screen readers only, before a negative amount
  minus: 'minus',

  // Add / edit modal
  add: 'Add category',
  edit: (name: string) => `Edit "${name}"`,
  addTitle: 'Add a category',
  editTitle: 'Edit category',
  nameLabel: 'Category name',
  plannedLabel: 'Planned amount',
  plannedHint: 'In LKR',
  plannedPlaceholder: 'e.g. 250,000',
  cancel: 'Cancel',
  save: 'Save',
  added: (name: string) => `"${name}" added`,
  saved: (name: string) => `"${name}" saved`,
  nameTaken: 'You already have a budget category with this name',
  gone: 'This category no longer exists.',

  // Delete
  delete: (name: string) => `Delete "${name}"`,
  deleteTitle: 'Delete this category?',
  deleteMessage: (name: string) =>
    `"${name}" and its planned amount will be removed. Its tasks stay and become uncategorised. This can't be undone.`,
  confirmDelete: 'Delete',
  deleted: (name: string) => `"${name}" deleted`,
  hasExpenses: "This category has expenses, so it can't be deleted.",
  someHaveExpenses: "Categories with expenses can't be deleted.",
} as const
