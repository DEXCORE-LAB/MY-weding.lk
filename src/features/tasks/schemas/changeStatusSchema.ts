import { z } from 'zod'

// "Change status" dialog. status = the chosen option's target; the backend checks the move
export const changeStatusSchema = z.object({
  status: z.string().min(1, 'Choose what you want to do'),
})

export type ChangeStatusFormValues = z.infer<typeof changeStatusSchema>
