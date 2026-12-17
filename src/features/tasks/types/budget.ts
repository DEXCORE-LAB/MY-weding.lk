// Money is LKR with 2 decimals (sent as JSON numbers), dates are yyyy-mm-dd

// GET/PUT /couple/budget; totalBudget is null until the couple sets it
export type Budget = {
  totalBudget: number | null
}

// Once set, the total can't go back to null (0 is the lowest)
export type BudgetRequest = {
  totalBudget: number
}

export type BudgetCategory = {
  id: number
  name: string
  plannedAmount: number
  displayOrder: number
}

// plannedAmount left out = 0; displayOrder left out = at the end
export type BudgetCategoryCreateRequest = {
  name: string
  plannedAmount?: number
  displayOrder?: number
}

// plannedAmount is required here; displayOrder left out keeps the place
export type BudgetCategoryUpdateRequest = {
  name: string
  plannedAmount: number
  displayOrder?: number
}

export type CategorySummary = {
  id: number
  name: string
  planned: number
  spent: number
  committed: number
  // planned - spent - committed; may be negative
  remaining: number
}

// GET /couple/budget/summary. Only the 3 total-based values are null, while no total is set
export type BudgetSummary = {
  totalBudget: number | null
  spent: number
  packageCommitments: number
  externalVendorCommitments: number
  commitments: number
  remaining: number | null
  plannedTotal: number
  unallocated: number | null
  overBudget: boolean
  overAllocated: boolean
  // Prices of tasks with no budget category
  uncategorisedCommitted: number
  categories: CategorySummary[]
}

export type Expense = {
  id: number
  budgetCategoryId: number
  title: string
  amount: number
  paidOn: string | null
  note: string | null
}

// POST and PUT body. PUT replaces everything: null paidOn / note are cleared
export type ExpenseRequest = {
  budgetCategoryId: number
  title: string
  amount: number
  paidOn: string | null
  note: string | null
}

// page is 0-based; categoryId null = every category
export type ExpenseListParams = {
  categoryId: number | null
  page: number
}
