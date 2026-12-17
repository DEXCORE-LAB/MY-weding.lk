import { api } from '../../../lib/axios'
import type { PageResponse } from '../../../types/page'
import type {
  Budget,
  BudgetCategory,
  BudgetCategoryCreateRequest,
  BudgetCategoryUpdateRequest,
  BudgetRequest,
  BudgetSummary,
  Expense,
  ExpenseListParams,
  ExpenseRequest,
} from '../types/budget'

export const EXPENSES_PAGE_SIZE = 10

// Total budget

export async function getBudget(signal?: AbortSignal) {
  const { data } = await api.get<Budget>('/couple/budget', { signal })
  return data
}

export async function setBudget(body: BudgetRequest) {
  const { data } = await api.put<Budget>('/couple/budget', body)
  return data
}

export async function getBudgetSummary(signal?: AbortSignal) {
  const { data } = await api.get<BudgetSummary>('/couple/budget/summary', { signal })
  return data
}

// Categories

export async function getBudgetCategories(signal?: AbortSignal) {
  const { data } = await api.get<BudgetCategory[]>('/couple/budget/categories', { signal })
  return data
}

export async function createBudgetCategory(body: BudgetCategoryCreateRequest) {
  const { data } = await api.post<BudgetCategory>('/couple/budget/categories', body)
  return data
}

export async function updateBudgetCategory(id: number, body: BudgetCategoryUpdateRequest) {
  const { data } = await api.put<BudgetCategory>(`/couple/budget/categories/${id}`, body)
  return data
}

// 400 CATEGORY_HAS_EXPENSES while it still has expenses
export async function deleteBudgetCategory(id: number) {
  await api.delete(`/couple/budget/categories/${id}`)
}

// Expenses

// Newest paid date first (backend order). Unknown categoryId gives 404, not an empty page
export async function getExpenses({ categoryId, page }: ExpenseListParams, signal?: AbortSignal) {
  const { data } = await api.get<PageResponse<Expense>>('/couple/budget/expenses', {
    params: {
      page,
      size: EXPENSES_PAGE_SIZE,
      ...(categoryId !== null && { categoryId }),
    },
    signal,
  })
  return data
}

export async function getExpense(id: number, signal?: AbortSignal) {
  const { data } = await api.get<Expense>(`/couple/budget/expenses/${id}`, { signal })
  return data
}

export async function createExpense(body: ExpenseRequest) {
  const { data } = await api.post<Expense>('/couple/budget/expenses', body)
  return data
}

// Replaces every field: null paidOn / note are cleared
export async function updateExpense(id: number, body: ExpenseRequest) {
  const { data } = await api.put<Expense>(`/couple/budget/expenses/${id}`, body)
  return data
}

export async function deleteExpense(id: number) {
  await api.delete(`/couple/budget/expenses/${id}`)
}
