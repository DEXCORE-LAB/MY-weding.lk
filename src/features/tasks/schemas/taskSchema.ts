import { z } from 'zod'
import type { TaskRequest, TaskStatusRequest } from '../types/task'
import { externalVendorSchema, toExternalVendorRequest } from './externalVendorSchema'
import { optionalDate, optionalId, optionalMoney, requiredText } from './formFields'

// Same limit as the backend TaskRequest
export const TASK_TITLE_MAX = 120

export const VENDOR_CATEGORY_REQUIRED = 'Pick a vendor category, or turn on Self task'

const title = requiredText(TASK_TITLE_MAX, 'Enter a task title')

// Run a superRefine even when another field is invalid, so all errors show at once.
// The refines only read fields that have no transform, so their values are safe there
const evenWithOtherErrors = {
  when: (payload: { value: unknown }) => typeof payload.value === 'object' && payload.value !== null,
}

// Edit form: every field is always sent, because PUT clears anything left out.
// "Self task" on = vendorCategoryId null; the earlier choice stays in the form
export const editTaskSchema = z
  .object({
    title,
    budgetCategoryId: optionalId,
    estimatedCost: optionalMoney,
    dueDate: optionalDate,
    selfTask: z.boolean(),
    vendorCategoryId: z.string(),
  })
  .superRefine((values, ctx) => {
    if (!values.selfTask && values.vendorCategoryId === '') {
      ctx.addIssue({ code: 'custom', path: ['vendorCategoryId'], message: VENDOR_CATEGORY_REQUIRED })
    }
  }, evenWithOtherErrors)
  .transform(
    (values): TaskRequest => ({
      title: values.title,
      vendorCategoryId: values.selfTask ? null : Number(values.vendorCategoryId),
      budgetCategoryId: values.budgetCategoryId,
      estimatedCost: values.estimatedCost,
      dueDate: values.dueDate,
    }),
  )

export type EditTaskFormInput = z.input<typeof editTaskSchema>
export type EditTaskFormValues = z.output<typeof editTaskSchema>

// Add form. "Self task" on = no vendor needed: the vendor category and outside vendor
// fields are kept in the form (so turning it off restores them) but not checked or sent
export const addTaskSchema = z
  .object({
    title,
    budgetCategoryId: optionalId,
    estimatedCost: optionalMoney,
    dueDate: optionalDate,
    selfTask: z.boolean(),
    // Checked below, only when they're used
    vendorCategoryId: z.string(),
    addVendorManually: z.boolean(),
    externalVendorName: z.string(),
    externalVendorContact: z.string(),
    externalPrice: z.string(),
  })
  .superRefine(
    (values, ctx) => {
      if (values.selfTask) return
      if (values.vendorCategoryId === '') {
        ctx.addIssue({ code: 'custom', path: ['vendorCategoryId'], message: VENDOR_CATEGORY_REQUIRED })
      }
      if (!values.addVendorManually) return
      const outside = externalVendorSchema.safeParse(values)
      if (outside.success) return
      for (const issue of outside.error.issues) {
        ctx.addIssue({ code: 'custom', path: issue.path, message: issue.message })
      }
    },
    evenWithOtherErrors,
  )
  .transform((values) => {
    const task: TaskRequest = {
      title: values.title,
      vendorCategoryId: values.selfTask ? null : Number(values.vendorCategoryId),
      budgetCategoryId: values.budgetCategoryId,
      estimatedCost: values.estimatedCost,
      dueDate: values.dueDate,
    }
    // Sent as a second call (PATCH to EXTERNAL_VENDOR) after the task is created
    const externalVendor: TaskStatusRequest | null =
      !values.selfTask && values.addVendorManually
        ? toExternalVendorRequest(externalVendorSchema.parse(values))
        : null
    return { task, externalVendor }
  })

export type AddTaskFormInput = z.input<typeof addTaskSchema>
export type AddTaskFormValues = z.output<typeof addTaskSchema>
