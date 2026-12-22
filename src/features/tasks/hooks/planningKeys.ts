import type { ExpenseListParams } from '../types/budget'

const all = ['couple-planning'] as const

// All task, budget and wedding query keys in one place, so a mutation can refresh a whole group
export const planningKeys = {
  all,
  tasks: () => [...all, 'tasks'] as const,
  taskList: () => [...planningKeys.tasks(), 'list'] as const,
  taskDetail: (id: number) => [...planningKeys.tasks(), 'detail', id] as const,
  budget: () => [...all, 'budget'] as const,
  budgetTotal: () => [...planningKeys.budget(), 'total'] as const,
  summary: () => [...planningKeys.budget(), 'summary'] as const,
  categories: () => [...planningKeys.budget(), 'categories'] as const,
  wedding: () => [...all, 'wedding'] as const,
  expenses: () => [...all, 'expenses'] as const,
  expenseLists: () => [...planningKeys.expenses(), 'list'] as const,
  expenseList: (params: ExpenseListParams) => [...planningKeys.expenseLists(), params] as const,
  expenseDetail: (id: number) => [...planningKeys.expenses(), 'detail', id] as const,
}
